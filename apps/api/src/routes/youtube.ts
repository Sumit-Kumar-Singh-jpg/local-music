import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db/client';
import { storageConfigured, queueYouTubeDownload } from '../services/youtubeDownloadService';

export function youtubeIdFromUrl(input: string): string | null {
  try {
    const url = new URL(input.trim());
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const host = url.hostname.toLowerCase();
    let id = '';
    if (['youtu.be', 'www.youtu.be'].includes(host)) id = url.pathname.split('/')[1] || '';
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'www.youtube-nocookie.com'].includes(host)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') || '' : /^\/(shorts|embed|live)\//.test(url.pathname) ? url.pathname.split('/')[2] || '' : '';
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}
export const youtubeRoutes = async (app: FastifyInstance) => {
  app.addHook('onRequest', app.authenticate);
  app.post('/import', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (request, reply) => {
    const { url } = z.object({ url: z.string().max(2048) }).parse(request.body);
    const youtubeId = youtubeIdFromUrl(url);
    if (!youtubeId) return reply.status(400).send({ error: 'Enter a valid YouTube video link.' });
    const existing = await prisma.track.findUnique({ where: { youtubeId }, include: { artist: true, album: true } });
    if (existing) return { track: existing, added: false };
    if (!storageConfigured()) return reply.status(503).send({ error: 'Music storage is not configured for downloads yet.' });
    try {
      const task = await queueYouTubeDownload(youtubeId, request.user.userId);
      return reply.status(202).send({ task, added: false });
    } catch { return reply.status(429).send({ error: 'Download queue is full. Please try again later.' }); }
  });
  app.get('/tasks/:id', async (request, reply) => {
    const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
    let task = await prisma.ingestionTask.findUnique({ where: { id } });
    if (!task || (task.userId !== request.user.userId && request.user.role !== 'ADMIN')) return reply.status(404).send({ error: 'Download not found.' });
    if (['PENDING', 'RUNNING'].includes(task.status) && Date.now() - task.updatedAt.getTime() > 10 * 60 * 1000) {
      task = await prisma.ingestionTask.update({ where: { id }, data: { status: 'FAILED', error: 'The server restarted or the download was interrupted. Please try again.' } });
    }
    const track = task.trackId ? await prisma.track.findUnique({ where: { id: task.trackId }, include: { artist: true, album: true } }) : null;
    return { task, track };
  });
  app.get('/search', { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (request, reply) => {
    const { q } = z.object({ q: z.string().trim().min(2).max(120) }).parse(request.query);
    const key = process.env.YOUTUBE_API_KEY;
    if (!key) return { configured: false, results: [] };
    const params = new URLSearchParams({ key, part: 'snippet', type: 'video', videoCategoryId: '10', maxResults: '10', q });
    try {
      const response = await fetch('https://www.googleapis.com/youtube/v3/search?' + params, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) return reply.status(502).send({ error: 'YouTube search is unavailable or its quota has been reached.' });
      const data = await response.json() as any;
      return { configured: true, results: (data.items || []).map((item: any) => ({ youtubeId: item.id.videoId, title: item.snippet.title, artistName: item.snippet.channelTitle, cover: item.snippet.thumbnails?.medium?.url, url: 'https://www.youtube.com/watch?v=' + item.id.videoId })) };
    } catch { return reply.status(502).send({ error: 'YouTube search could not be reached.' }); }
  });
};
