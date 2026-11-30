import { FastifyInstance } from 'fastify';
import { prisma } from '../db/client';
import { z } from 'zod';
const params = z.object({ id: z.string() });
export const playlistRoutes = async (app: FastifyInstance) => {
  app.addHook('onRequest', app.authenticate);
  app.get('/', async (request) => {
    const playlists = await prisma.playlist.findMany({ where: { userId: request.user.userId }, orderBy: { updatedAt: 'desc' } });
    return { playlists: playlists.map(p => ({ ...p, trackCount: p.songs.length })) };
  });
  app.post('/', async (request, reply) => {
    const data = z.object({ name: z.string().trim().min(1).max(200), description: z.string().max(2000).default('') }).parse(request.body);
    const playlist = await prisma.playlist.create({ data: { ...data, userId: request.user.userId, songs: [] } });
    return reply.status(201).send({ playlist: { ...playlist, tracks: [], trackCount: 0 } });
  });
  app.get('/:id', async (request, reply) => {
    const { id } = params.parse(request.params);
    const playlist = await prisma.playlist.findFirst({ where: { id, userId: request.user.userId } });
    if (!playlist) return reply.status(404).send({ error: 'Playlist not found' });
    const found = await prisma.track.findMany({ where: { id: { in: playlist.songs } }, include: { artist: true, album: true } });
    const tracks = playlist.songs.flatMap(id => found.find(t => t.id === id) || []);
    return { playlist: { ...playlist, tracks, trackCount: tracks.length, coverArt: tracks[0]?.coverUrl || tracks[0]?.album?.coverArt } };
  });
  app.delete('/:id', async (request, reply) => {
    const { id } = params.parse(request.params);
    const result = await prisma.playlist.deleteMany({ where: { id, userId: request.user.userId } });
    if (!result.count) return reply.status(404).send({ error: 'Playlist not found' });
    return { success: true };
  });
  app.post('/:id/tracks', async (request, reply) => {
    const { id } = params.parse(request.params);
    const { trackId } = z.object({ trackId: z.string() }).parse(request.body);
    if (!await prisma.track.findUnique({ where: { id: trackId } })) return reply.status(404).send({ error: 'Track not found' });
    if (!await prisma.playlist.findFirst({ where: { id, userId: request.user.userId } })) return reply.status(404).send({ error: 'Playlist not found' });
    await prisma.playlist.updateMany({ where: { id, userId: request.user.userId, NOT: { songs: { has: trackId } } }, data: { songs: { push: trackId } } });
    return { success: true };
  });
  app.delete('/:id/tracks/:trackId', async (request, reply) => {
    const { id, trackId } = z.object({ id: z.string(), trackId: z.string() }).parse(request.params);
    const result = await prisma.$executeRaw`UPDATE "Playlist" SET "songs" = array_remove("songs", ${trackId}), "updatedAt" = NOW() WHERE "id" = ${id} AND "userId" = ${request.user.userId}`;
    if (!result) return reply.status(404).send({ error: 'Playlist not found' });
    return { success: true };
  });
};
