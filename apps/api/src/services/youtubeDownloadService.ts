import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import pLimit from 'p-limit';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { z } from 'zod';
import { prisma } from '../db/client';

const worker = pLimit(1);
const submissions = new Map<string, Promise<any>>();
const resultSchema = z.object({ filepath: z.string(), title: z.string(), artist: z.string(), duration: z.number().positive() });
function rootDirectory() {
  const cwd = process.cwd();
  return fs.existsSync(path.join(cwd, 'apps/api/package.json')) ? cwd : path.resolve(cwd, '../..');
}
export function storageConfigured() {
  return Boolean(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_ENDPOINT_URL_S3 && process.env.S3_BUCKET);
}
export function downloadAudio(videoId: string, directory: string, progress: (value: number) => void) {
  return new Promise<z.infer<typeof resultSchema>>((resolve, reject) => {
    const root = rootDirectory();
    const bundled = path.join(root, '.tools/yt-dlp');
    const binary = process.env.YT_DLP_BINARY || (fs.existsSync(bundled) ? bundled : process.platform === 'win32' ? 'python' : 'python3');
    const prefix = binary === 'python' || binary === 'python3' ? ['-m', 'yt_dlp'] : [];
    const args = [
      ...prefix, '--no-playlist', '--quiet', '--no-progress', '--write-info-json',
      '--format', 'bestaudio[ext=m4a]/bestaudio', '--output', path.join(directory, 'audio.%(ext)s'),
      '--max-filesize', '50M', '--match-filters', 'duration <= 1800 & !is_live',
      '--socket-timeout', '20', '--retries', '2', '--fragment-retries', '2', '--js-runtimes', 'node',
      '--print', 'after_move:filepath', 'https://www.youtube.com/watch?v=' + videoId,
    ];
    const child = spawn(binary, args, { shell: false, windowsHide: true, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    let stdout = '', stderr = '', timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; child.kill('SIGTERM'); }, 300000);
    child.stdout.on('data', chunk => { stdout = (stdout + chunk.toString()).slice(-65536); progress(20); });
    child.stderr.on('data', chunk => { stderr = (stderr + chunk.toString()).slice(-4000); });
    child.on('error', () => { clearTimeout(timeout); reject(new Error('The server downloader is not installed or could not start.')); });
    child.on('close', code => {
      clearTimeout(timeout);
      if (code === 0) {
        try {
          const info = JSON.parse(fs.readFileSync(path.join(directory, 'audio.info.json'), 'utf8'));
          const filepath = stdout.trim().split(/\r?\n/).pop();
          return resolve(resultSchema.parse({ filepath, title: info.track || info.title, artist: info.artist || info.channel || info.uploader || 'Unknown Artist', duration: info.duration }));
        } catch { return reject(new Error('No audio downloaded. Use a non-live video under 30 minutes and 50 MB.')); }
      }
      if (timedOut) return reject(new Error('Download timed out. Try a shorter video.'));
      console.warn('[YouTube downloader]', stderr.slice(-2000));
      if (/Failed to extract any player response/i.test(stderr)) return reject(new Error('YouTube could not provide this video to the server. The video may be restricted or this server may be blocked. No song was added.'));
      if (/sign in|bot|403|429|not available|unavailable|private|removed|age.restrict/i.test(stderr)) return reject(new Error('YouTube rejected this server download or the video is restricted. No song was added.'));
      reject(new Error('Audio download failed. Use a non-live video under 30 minutes and 50 MB.'));
    });
  });
}
async function runDownload(taskId: string, videoId: string) {
  let directory: string | undefined;
  let uploadedKey: string | undefined;
  let s3: S3Client | undefined;
  let saved = false;
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  try {
    const existing = await prisma.track.findUnique({ where: { youtubeId: videoId } });
    if (existing) {
      await prisma.ingestionTask.update({ where: { id: taskId }, data: { status: 'COMPLETED', trackId: existing.id, progress: 100, completedTracks: 1 } });
      return;
    }
    await prisma.ingestionTask.update({ where: { id: taskId }, data: { status: 'RUNNING', progress: 2 } });
    directory = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'lm-youtube-'));
    let progress = 2;
    heartbeat = setInterval(() => { void prisma.ingestionTask.updateMany({ where: { id: taskId, status: 'RUNNING' }, data: { progress } }).catch(console.error); }, 2000);
    const audio = await downloadAudio(videoId, directory, value => { progress = value; });
    clearInterval(heartbeat);
    const resolved = path.resolve(audio.filepath);
    if (path.dirname(resolved) !== path.resolve(directory)) throw new Error('Downloader returned an invalid file path.');
    const stat = await fs.promises.stat(resolved);
    if (stat.size < 1024 || stat.size > 50 * 1024 * 1024) throw new Error('Downloaded audio has an invalid size.');
    const extension = path.extname(resolved).toLowerCase();
    if (!['.m4a', '.mp3', '.webm', '.opus', '.ogg', '.mp4'].includes(extension)) throw new Error('Downloaded audio format is unsupported.');
    const { parseFile } = await import('music-metadata');
    const metadata = await parseFile(resolved);
    const duration = Math.round(metadata.format.duration || audio.duration);
    if (!duration || duration > 1800) throw new Error('Invalid audio duration.');
    await prisma.ingestionTask.update({ where: { id: taskId }, data: { progress: 95 } });
    s3 = new S3Client({ forcePathStyle: true, endpoint: process.env.AWS_ENDPOINT_URL_S3 });
    uploadedKey = 'audio/youtube/' + randomUUID() + extension;
    const contentType = extension === '.mp3' ? 'audio/mpeg' : extension === '.webm' ? 'audio/webm' : extension === '.ogg' || extension === '.opus' ? 'audio/ogg' : 'audio/mp4';
    await s3.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: uploadedKey, Body: fs.createReadStream(resolved), ContentLength: stat.size, ContentType: contentType }), { abortSignal: AbortSignal.timeout(60000) });
    const remoteUrl = process.env.AWS_ENDPOINT_URL_S3!.replace(/\/$/, '') + '/' + process.env.S3_BUCKET + '/' + uploadedKey;
    const track = await prisma.$transaction(async tx => {
      const artist = await tx.artistProfile.findFirst({ where: { name: audio.artist } }) ||
        await tx.artistProfile.create({ data: { name: audio.artist.slice(0, 200) } });
      const track = await tx.track.create({ data: { title: audio.title.slice(0, 300), artistId: artist.id, duration, youtubeId: videoId, audioUrl: '', coverUrl: 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg' } });
      await tx.track.update({ where: { id: track.id }, data: { audioUrl: '/api/music/' + track.id + '/stream' } });
      await tx.songStorage.create({ data: { trackId: track.id, filePath: remoteUrl, storageType: 'S3' } });
      await tx.ingestionTask.update({ where: { id: taskId }, data: { status: 'COMPLETED', trackId: track.id, progress: 100, completedTracks: 1 } });
      return track;
    });
    saved = Boolean(track);
  } catch (error) {
    if (s3 && uploadedKey && !saved) await s3.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: uploadedKey }), { abortSignal: AbortSignal.timeout(15000) }).catch(console.error);
    await prisma.ingestionTask.update({ where: { id: taskId }, data: { status: 'FAILED', error: error instanceof Error ? error.message.slice(0, 500) : 'Download failed.' } }).catch(console.error);
  } finally {
    clearInterval(heartbeat);
    s3?.destroy();
    if (directory && path.basename(directory).startsWith('lm-youtube-') && path.dirname(directory) === os.tmpdir()) await fs.promises.rm(directory, { recursive: true, force: true }).catch(console.error);
  }
}
export function queueYouTubeDownload(videoId: string, userId: string) {
  const key = userId + ':' + videoId;
  const existing = submissions.get(key);
  if (existing) return existing;
  const submission = (async () => {
    if (worker.pendingCount >= 10) throw new Error('Download queue is full. Please try again later.');
    const task = await prisma.ingestionTask.create({ data: { url: 'https://www.youtube.com/watch?v=' + videoId, userId, status: 'PENDING', totalTracks: 1 } });
    void worker(() => runDownload(task.id, videoId)).finally(() => submissions.delete(key)).catch(console.error);
    return task;
  })();
  submissions.set(key, submission);
  void submission.catch(() => submissions.delete(key));
  return submission;
}
