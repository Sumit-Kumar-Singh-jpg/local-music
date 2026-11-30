import { FastifyInstance } from 'fastify';
import { prisma } from '../db/client';
import { z } from 'zod';

export const albumsRoutes = async (app: FastifyInstance) => {
  app.get('/:id', async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params);
    const album = await prisma.album.findUnique({ where: { id }, include: { artist: true, tracks: { include: { artist: true } } } });
    if (!album) return reply.status(404).send({ error: 'Album not found' });
    return { album, tracks: album.tracks };
  });
};
