import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from './app';
import { prisma } from './db/client';
import { AuthService } from './services/authService';

test('API validation, authorization, album contract and serialization', async () => {
  const app = await buildApp();
  const originalUser = AuthService.validateUser;
  const originalAlbum = prisma.album.findUnique;
  AuthService.validateUser = async () => ({ id: 'u1', role: 'USER', isApproved: true, passwordHash: 'private' } as any);
  (prisma.album as any).findUnique = async () => null;
  try {
    await app.ready();
    const token = app.jwt.sign({ userId: 'u1', role: 'ADMIN' });
    const headers = { authorization: `Bearer ${token}` };
    assert.equal((await app.inject({ url: '/api/admin/users', headers })).statusCode, 403, 'database role overrides stale token');
    assert.equal((await app.inject({ url: '/api/playlists' })).statusCode, 401);
    assert.equal((await app.inject({ method: 'POST', url: '/api/playlists', headers, payload: { name: '' } })).statusCode, 400);
    const me = await app.inject({ url: '/api/auth/me', headers });
    assert.equal(me.statusCode, 200);
    assert.equal(me.headers['cross-origin-resource-policy'], 'cross-origin');
    assert.equal(me.json().user.passwordHash, undefined);
    assert.equal((await app.inject({ url: '/api/albums/missing' })).statusCode, 404);
  } finally {
    AuthService.validateUser = originalUser;
    prisma.album.findUnique = originalAlbum;
    await app.close();
  }
  const second = await buildApp();
  try { await second.ready(); assert.ok(second.hasRoute({ method: 'GET', url: '/api/music/trending' })); }
  finally { await second.close(); }
});

test('registration maps display name into profile, not User', async () => {
  const original = prisma.user.create;
  let data: any;
  (prisma.user as any).create = async (input: any) => { data = input.data; return input.data; };
  try {
    await AuthService.createUser({ name: 'Listener', email: 'a@example.com', username: 'listener', passwordHash: 'hash' });
    assert.equal(data.name, undefined);
    assert.equal(data.profile.create.displayName, 'Listener');
    assert.equal(data.isApproved, false);
  } finally { prisma.user.create = original; }
});
