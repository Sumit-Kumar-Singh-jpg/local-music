const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
if (!process.env.RENDER || !process.env.DATABASE_URL) process.exit(0);
(async () => {
  const release = 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.11.23/';
  const binaryName = 'yt-dlp_linux';
  const [binary, checksums] = await Promise.all([fetch(release + binaryName), fetch(release + 'SHA2-256SUMS')]);
  if (!binary.ok || !checksums.ok) throw new Error('Could not download the server audio tool.');
  const bytes = Buffer.from(await binary.arrayBuffer());
  const expected = (await checksums.text()).split(/\r?\n/).find(line => line.trim().endsWith(' ' + binaryName))?.trim().split(/\s+/)[0];
  if (!expected || createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error('Downloader checksum verification failed.');
  await fs.mkdir('.tools', { recursive: true });
  await fs.writeFile(path.resolve('.tools/yt-dlp'), bytes, { mode: 0o755 });
  console.log('Verified YouTube audio downloader installed.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
