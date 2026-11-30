import { FastifyInstance } from 'fastify';
import { prisma } from '../db/client';
import { z } from 'zod';
export const libraryRoutes = async (app: FastifyInstance) => {
  app.addHook('onRequest', app.authenticate);
  app.get('/likes', async (request) => {
    const likes = await prisma.trackLike.findMany({ where: { userId: request.user.userId }, orderBy: { createdAt: 'desc' }, include: { track: { include: { artist: true, album: true } } } });
    return { tracks: likes.map(like => like.track) };
  });
  app.post('/like', async (request, reply) => {
    const { trackId } = z.object({ trackId: z.string() }).parse(request.body);
    if (!await prisma.track.findUnique({ where: { id: trackId } })) return reply.status(404).send({ error: 'Track not found' });
    const userId = request.user.userId;
    await prisma.trackLike.upsert({ where: { userId_trackId: { userId, trackId } }, create: { userId, trackId }, update: {} });
    return { success: true };
  });
  app.post('/unlike', async (request) => {
    const { trackId } = z.object({ trackId: z.string() }).parse(request.body);
    await prisma.trackLike.deleteMany({ where: { userId: request.user.userId, trackId } });
    return { success: true };
  });
};
