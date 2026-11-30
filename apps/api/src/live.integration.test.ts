import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { buildApp } from './app';
import { prisma } from './db/client';

test('live PostgreSQL: registration, approval, playlists, ownership, likes and albums', async () => {
  const app = await buildApp();
  const suffix = randomUUID();
  const usernames = [`verify_owner_${suffix}`, `verify_other_${suffix}`];
  const password = randomUUID();
  let artistId: string | undefined;
  try {
    await app.ready();
    assert.equal((await app.inject({ url: '/health' })).statusCode, 200);
    const tokens: string[] = [];
    const userIds: string[] = [];
    for (const username of usernames) {
      const registration = await app.inject({ method: 'POST', url: '/api/auth/register', payload: {
        name: 'Temporary integration listener', username, email: `${username}@example.invalid`, password,
      } });
      assert.equal(registration.statusCode, 200, registration.body);
      assert.equal(registration.json().user.passwordHash, undefined);
      const userId = registration.json().user.id;
      userIds.push(userId);
      const pending = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { identifier: username, password } });
      assert.equal(pending.statusCode, 403);
      await prisma.user.update({ where: { id: userId }, data: { isApproved: true } });
      const login = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { identifier: username, password } });
      assert.equal(login.statusCode, 200, login.body);
      tokens.push(login.json().token);
    }
    const owner = { authorization: `Bearer ${tokens[0]}` };
    const other = { authorization: `Bearer ${tokens[1]}` };
    const artist = await prisma.artistProfile.create({ data: { userId: userIds[0], name: 'Temporary test artist' } });
    artistId = artist.id;
    const album = await prisma.album.create({ data: { title: 'Temporary test album', artistId: artist.id } });
    const track = await prisma.track.create({ data: { title: 'Temporary test track', artistId: artist.id, albumId: album.id, duration: 1, audioUrl: '/api/media/test.mp3' } });
    const created = await app.inject({ method: 'POST', url: '/api/playlists', headers: owner, payload: { name: 'Integration playlist', description: 'Temporary' } });
    assert.equal(created.statusCode, 201, created.body);
    const id = created.json().playlist.id;
    const url = `/api/playlists/${id}`;
    for (let i = 0; i < 2; i++) {
      const added = await app.inject({ method: 'POST', url: `${url}/tracks`, headers: owner, payload: { trackId: track.id } });
      assert.equal(added.statusCode, 200, added.body);
    }
    const stored = await prisma.playlist.findUniqueOrThrow({ where: { id } });
    assert.deepEqual(stored.songs, [track.id]);
    const fetched = await app.inject({ url, headers: owner });
    assert.equal(fetched.json().playlist.trackCount, 1);
    assert.equal(fetched.json().playlist.description, 'Temporary');
    assert.equal((await app.inject({ url, headers: other })).statusCode, 404);
    assert.equal((await app.inject({ method: 'POST', url: `${url}/tracks`, headers: other, payload: { trackId: track.id } })).statusCode, 404);
    assert.equal((await app.inject({ method: 'DELETE', url, headers: other })).statusCode, 404);
    for (let i = 0; i < 2; i++) {
      assert.equal((await app.inject({ method: 'POST', url: '/api/library/like', headers: owner, payload: { trackId: track.id } })).statusCode, 200);
    }
    assert.equal(await prisma.trackLike.count({ where: { userId: userIds[0], trackId: track.id } }), 1);
    assert.equal((await prisma.track.findUniqueOrThrow({ where: { id: track.id } })).playCount, 0);
    assert.equal((await app.inject({ url: '/api/library/likes', headers: owner })).json().tracks.length, 1);
    assert.equal((await app.inject({ url: '/api/library/likes', headers: other })).json().tracks.length, 0);
    for (let i = 0; i < 2; i++) {
      assert.equal((await app.inject({ method: 'POST', url: '/api/library/unlike', headers: owner, payload: { trackId: track.id } })).statusCode, 200);
    }
    assert.equal(await prisma.trackLike.count({ where: { userId: userIds[0] } }), 0);
    assert.equal((await app.inject({ url: `/api/albums/${album.id}` })).json().tracks[0].id, track.id);
    assert.equal((await app.inject({ method: 'DELETE', url: `${url}/tracks/${track.id}`, headers: owner })).statusCode, 200);
    assert.deepEqual((await prisma.playlist.findUniqueOrThrow({ where: { id } })).songs, []);
    assert.equal((await app.inject({ method: 'DELETE', url, headers: owner })).statusCode, 200);
    assert.equal((await app.inject({ url: '/api/admin/users', headers: owner })).statusCode, 403);
    await prisma.user.delete({ where: { id: userIds[0] } });
    assert.equal((await prisma.artistProfile.findUniqueOrThrow({ where: { id: artist.id } })).userId, null);
    assert.equal((await prisma.track.findUniqueOrThrow({ where: { id: track.id } })).title, track.title);
  } finally {
    await app.close();
    if (artistId) await prisma.artistProfile.deleteMany({ where: { id: artistId } });
    await prisma.user.deleteMany({ where: { username: { in: usernames } } });
    await prisma.$disconnect();
  }
});
