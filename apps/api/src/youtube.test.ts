import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import childProcess from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { youtubeIdFromUrl } from './routes/youtube';
import { downloadAudio } from './services/youtubeDownloadService';
import { buildApp } from './app';
import { AuthService } from './services/authService';
import { prisma } from './db/client';

test('Download API authenticates, validates, deduplicates and protects job ownership', async () => {
  const app = await buildApp();
  const user = mock.method(AuthService, 'validateUser', async () => ({ id: 'u1', role: 'USER', isApproved: true } as any));
  const originalTrack = prisma.track.findUnique;
  const originalTask = prisma.ingestionTask.findUnique;
  (prisma.track as any).findUnique = async () => ({ id: 'track-1', youtubeId: 'BaW_jenozKc' });
  (prisma.ingestionTask as any).findUnique = async () => ({ userId: 'u2', status: 'RUNNING' });
  try {
    await app.ready();
    const headers = { authorization: 'Bearer ' + app.jwt.sign({ userId: 'u1', role: 'USER' }) };
    assert.equal((await app.inject({ method: 'POST', url: '/api/youtube/import', payload: { url: 'https://youtu.be/BaW_jenozKc' } })).statusCode, 401);
    assert.equal((await app.inject({ method: 'POST', url: '/api/youtube/import', headers, payload: { url: 'https://example.com/song' } })).statusCode, 400);
    const duplicate = await app.inject({ method: 'POST', url: '/api/youtube/import', headers, payload: { url: 'https://youtu.be/BaW_jenozKc' } });
    assert.equal(duplicate.statusCode, 200);
    assert.equal(duplicate.json().track.id, 'track-1');
    assert.equal((await app.inject({ url: '/api/youtube/tasks/68c7387c-064e-4570-b83e-ad0fc982be6d', headers })).statusCode, 404);
  } finally { user.mock.restore(); prisma.track.findUnique = originalTrack; prisma.ingestionTask.findUnique = originalTask; await app.close(); }
});

test('YouTube link parsing accepts video formats and rejects other hosts and playlists', () => {
  const id = 'BaW_jenozKc';
  for (const url of ['https://youtube.com/watch?v=' + id, 'https://youtu.be/' + id + '?si=abc', 'https://music.youtube.com/watch?v=' + id, 'https://youtube.com/shorts/' + id, 'https://youtube.com/live/' + id]) assert.equal(youtubeIdFromUrl(url), id);
  for (const url of ['https://youtube.com.evil.test/watch?v=' + id, 'https://example.com/' + id, 'file:///watch?v=' + id, 'https://youtube.com/playlist?list=abc', 'not a url', 'https://youtube.com/watch?v=short']) assert.equal(youtubeIdFromUrl(url), null);
});
test('Downloader uses separate arguments and parses the completed audio metadata', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'lm-youtube-test-'));
  const file = path.join(directory, 'audio.m4a');
  fs.writeFileSync(path.join(directory, 'audio.info.json'), JSON.stringify({ title: 'Sample', uploader: 'Test channel', duration: 12 }));
  const stub = mock.method(childProcess, 'spawn', (_binary: unknown, args: string[], options: any) => {
    assert.equal(options.shell, false);
    assert.ok(args.includes('--no-playlist'));
    assert.equal(args.at(-1), 'https://www.youtube.com/watch?v=BaW_jenozKc');
    const child = Object.assign(new EventEmitter(), { stdout: new PassThrough(), stderr: new PassThrough(), kill: () => true });
    process.nextTick(() => { child.stdout.write(file + '\r\n'); child.emit('close', 0); });
    return child as any;
  });
  try { const result = await downloadAudio('BaW_jenozKc', directory, () => {}); assert.equal(result.filepath, file); assert.equal(result.artist, 'Test channel'); assert.equal(result.duration, 12); }
  finally { stub.mock.restore(); fs.rmSync(directory, { recursive: true }); }
});
test('YouTube server blocks are reported as failures rather than empty tracks', async () => {
  const stub = mock.method(childProcess, 'spawn', () => {
    const child = Object.assign(new EventEmitter(), { stdout: new PassThrough(), stderr: new PassThrough(), kill: () => true });
    process.nextTick(() => { child.stderr.write('Sign in to confirm you are not a bot'); child.emit('close', 1); });
    return child as any;
  });
  try { await assert.rejects(downloadAudio('BaW_jenozKc', os.tmpdir(), () => {}), /YouTube rejected this server/); }
  finally { stub.mock.restore(); }
});

test('Missing YouTube responses explain server restrictions without blaming audio limits', async () => {
  const stub = mock.method(childProcess, 'spawn', () => {
    const child = Object.assign(new EventEmitter(), { stdout: new PassThrough(), stderr: new PassThrough(), kill: () => true });
    process.nextTick(() => { child.stderr.write('ERROR: Failed to extract any player response'); child.emit('close', 1); });
    return child as any;
  });
  try { await assert.rejects(downloadAudio('BaW_jenozKc', os.tmpdir(), () => {}), /server may be blocked/); }
  finally { stub.mock.restore(); }
});
