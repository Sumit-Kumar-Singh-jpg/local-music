import 'dotenv/config';
import { config } from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { randomBytes, createHash, randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import dns from 'dns';
import pg from 'pg';
import pLimit from 'p-limit';
config({ path: '.env.deploy.local' });
const resolver = new dns.Resolver();
resolver.setServers(['1.1.1.1']);
const originalLookup = dns.lookup;
(dns as any).lookup = (host: string, options: any, callback: any) => {
  if (!host.endsWith('.neon.tech')) return (originalLookup as any)(host, options, callback);
  const cb = typeof options === 'function' ? options : callback;
  resolver.resolve4(host, (error, addresses) => {
    if (error) return cb(error);
    if (options?.all) cb(null, addresses.map(address => ({ address, family: 4 })));
    else cb(null, addresses[0], 4);
  });
};
const local = new PrismaClient();
const cloud = new pg.Client({ connectionString: process.env.CLOUD_DATABASE_URL });
const s3 = new S3Client({ forcePathStyle: true, endpoint: process.env.AWS_ENDPOINT_URL_S3 });
async function upsert(table: string, data: Record<string, any>, conflict = 'id') {
  const keys = Object.keys(data);
  const updates = keys.filter(k => k !== conflict).map(k => '"' + k + '" = EXCLUDED."' + k + '"').join(', ');
  await cloud.query('INSERT INTO "' + table + '" (' + keys.map(k => '"' + k + '"').join(',') + ') VALUES (' + keys.map((_,i) => '$' + (i+1)).join(',') + ') ON CONFLICT ("' + conflict + '") DO UPDATE SET ' + updates, keys.map(k => data[k]));
}
async function main() {
  await cloud.connect();
  await cloud.query('CREATE TABLE IF NOT EXISTS "_prisma_migrations" ("id" VARCHAR(36) PRIMARY KEY, "checksum" VARCHAR(64) NOT NULL, "finished_at" TIMESTAMPTZ, "migration_name" VARCHAR(255) NOT NULL, "logs" TEXT, "rolled_back_at" TIMESTAMPTZ, "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(), "applied_steps_count" INTEGER NOT NULL DEFAULT 0)');
  const migrations = 'apps/api/src/db/prisma/migrations';
  for (const dir of fs.readdirSync(migrations).sort()) {
    const file = path.join(migrations, dir, 'migration.sql');
    if (!fs.existsSync(file)) continue;
    if ((await cloud.query('SELECT id FROM "_prisma_migrations" WHERE migration_name = $1', [dir])).rowCount) continue;
    const sql = fs.readFileSync(file, 'utf8');
    await cloud.query('BEGIN');
    try {
      await cloud.query(sql);
      await cloud.query('INSERT INTO "_prisma_migrations" (id, checksum, migration_name, finished_at, applied_steps_count) VALUES ($1,$2,$3,now(),1)', [randomUUID(), createHash('sha256').update(sql).digest('hex'), dir]);
      await cloud.query('COMMIT');
    } catch (error) { await cloud.query('ROLLBACK'); throw error; }
    console.log('Applied ' + dir);
  }
  const artists = await local.artistProfile.findMany();
  for (const artist of artists) {
    if (!artist.userId) continue;
    if (!(await cloud.query('SELECT id FROM "User" WHERE id=$1', [artist.userId])).rowCount) {
      await upsert('User', { id: artist.userId, email: artist.id + '@catalogue.invalid', username: 'catalogue_' + artist.id, passwordHash: await bcrypt.hash(randomBytes(32).toString('hex'),10), role: 'USER', isApproved: false, createdAt: new Date(), updatedAt: new Date() });
    }
    await upsert('ArtistProfile', artist);
  }
  for (const album of await local.album.findMany()) await upsert('Album', album);
  const tracks = await local.track.findMany({ include: { storage: true } });
  let uploaded = 0;
  const limit = pLimit(4);
  await Promise.all(tracks.map(track => limit(async () => {
    if (!track.storage) return;
    if ((await cloud.query('SELECT id FROM "SongStorage" WHERE "trackId"=$1', [track.id])).rowCount) { uploaded++; return; }
    const file = path.isAbsolute(track.storage.filePath) ? track.storage.filePath : path.resolve('apps/api/media', track.storage.filePath);
    if (!fs.existsSync(file) || !fs.statSync(file).size) return;
    const ext = path.extname(file).toLowerCase();
    const key = 'audio/' + track.id + ext;
    await s3.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key, Body: fs.createReadStream(file), ContentLength: fs.statSync(file).size, ContentType: ext === '.mp3' ? 'audio/mpeg' : ext === '.flac' ? 'audio/flac' : 'audio/mp4' }));
    const url = process.env.AWS_ENDPOINT_URL_S3 + '/' + process.env.S3_BUCKET + '/' + key;
    let coverUrl = null;
    try {
      const { parseFile } = await import('music-metadata');
      const picture = (await parseFile(file)).common.picture?.[0];
      if (picture) {
        const coverKey = 'covers/' + track.id;
        await s3.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: coverKey, Body: picture.data, ContentType: picture.format }));
        coverUrl = process.env.AWS_ENDPOINT_URL_S3 + '/' + process.env.S3_BUCKET + '/' + coverKey;
      }
    } catch { /* Embedded cover art is optional. */ }
    const { storage, ...data } = track;
    await upsert('Track', { ...data, audioUrl: url, coverUrl });
    await upsert('SongStorage', { id: storage.id, trackId: track.id, storageType: 'S3', filePath: url, createdAt: storage.createdAt }, 'trackId');
    console.log('Uploaded ' + (++uploaded) + '/' + tracks.filter(t => t.storage).length);
  })));
  if (!(await cloud.query('SELECT id FROM "User" WHERE username=$1', ['sumit'])).rowCount) {
    const password = randomBytes(18).toString('base64url');
    const id = randomUUID();
    await upsert('User', { id, username: 'sumit', email: 'owner@localmusic.invalid', passwordHash: await bcrypt.hash(password,12), role: 'ADMIN', isApproved: true, createdAt: new Date(), updatedAt: new Date() });
    await upsert('Profile', { id: randomUUID(), userId: id, handle: 'sumit', displayName: 'Sumit' });
    fs.appendFileSync('.env.deploy.local', 'CLOUD_ADMIN_USERNAME=sumit\nCLOUD_ADMIN_PASSWORD=' + password + '\n');
  }
  console.log('Cloud catalogue ready: ' + uploaded + ' tracks. Existing listener accounts were not uploaded.');
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(async () => { await local.$disconnect(); await cloud.end(); s3.destroy(); });
