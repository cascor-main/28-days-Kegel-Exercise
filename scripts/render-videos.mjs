// Renders every lesson timeline to MP4 (H.264) and WebM (VP9) with FFmpeg,
// writes WebVTT captions, and updates src/data/videos.json.
//
// The videos contain artwork only. Labels and captions are drawn live on top in
// the viewer's language, so one video serves English and Filipino.
//
// Usage:
//   node scripts/render-videos.mjs                 # all videos + captions
//   node scripts/render-videos.mjs --captions-only # captions only
//   node scripts/render-videos.mjs v03 v01-female  # selected stems
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const captionsOnly = args.includes('--captions-only');
const only = args.filter((a) => !a.startsWith('--'));
const FPS = Number(process.env.FPS || 24);
const W = 960;
const H = 540;

const server = await createServer({ root, logLevel: 'error', server: { port: 5310, strictPort: false } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: W / 640 });
await page.goto(new URL('render.html?t=0', url).href);
await page.waitForFunction(() => typeof window.__jobs === 'function');
await page.evaluate(() => document.fonts.ready);
const jobs = await page.evaluate(() => window.__jobs());

await mkdir(path.join(root, 'public', 'captions'), { recursive: true });
await mkdir(path.join(root, 'public', 'media'), { recursive: true });
for (const j of jobs) {
  for (const lang of ['en', 'fil']) await writeFile(path.join(root, 'public', 'captions', `${j.stem}.${lang}.vtt`), j.vtt[lang]);
}
console.log(`captions: ${jobs.length * 2} files`);

const manifest = {};
if (!captionsOnly) {
  for (const j of jobs) {
    manifest[j.stem] = { duration: j.duration };
    if (only.length && !only.includes(j.stem)) continue;
    const t0 = Date.now();
    const mp4 = path.join(root, 'public', 'media', `${j.stem}.mp4`);
    const webm = path.join(root, 'public', 'media', `${j.stem}.webm`);
    const ff = spawn(
      'ffmpeg',
      [
        '-y', '-loglevel', 'error',
        '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        // H.264 for the widest support (Safari/iOS); faststart so it can play while loading.
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4,
        // VP9 as a smaller fallback.
        '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '42', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-pix_fmt', 'yuv420p', '-an', webm,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))));
    const frames = Math.round(j.duration * FPS);
    for (let i = 0; i < frames; i++) {
      await page.evaluate((f) => window.__frame(f), { id: j.id, t: i / FPS, anatomy: j.anatomy, lang: 'en', layer: 'art' });
      const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await done;
    console.log(`${j.stem}: ${frames} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await writeFile(path.join(root, 'src', 'data', 'videos.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log('wrote src/data/videos.json');
}

await browser.close();
await server.close();
