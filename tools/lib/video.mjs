import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { site, videos } from '../site.config.mjs';
import { esc } from './html.mjs';

/** Read duration, size and fast-start state from an MP4 without any dependency. */
export function probeMp4(buffer) {
  const mvhd = buffer.indexOf('mvhd', 0, 'latin1');
  if (mvhd < 0) return null;
  const v1 = buffer[mvhd + 4] === 1;
  const timescale = buffer.readUInt32BE(mvhd + 4 + (v1 ? 20 : 12));
  const ticks = v1 ? Number(buffer.readBigUInt64BE(mvhd + 28)) : buffer.readUInt32BE(mvhd + 20);
  let width = 0;
  let height = 0;
  for (let at = buffer.indexOf('tkhd', 0, 'latin1'); at >= 0; at = buffer.indexOf('tkhd', at + 4, 'latin1')) {
    const base = at + 4 + (buffer[at + 4] === 1 ? 88 : 76);
    const w = buffer.readUInt32BE(base) / 65536;
    const h = buffer.readUInt32BE(base + 4) / 65536;
    if (w && h) { width = Math.round(w); height = Math.round(h); break; }
  }
  const mdat = buffer.indexOf('mdat', 0, 'latin1');
  return { seconds: ticks / timescale, width, height, fastStart: mdat < 0 || mvhd < mdat };
}

const timings = JSON.parse(readFileSync(new URL('../video/timings.json', import.meta.url), 'utf8'));
export const transcript = (key) => timings[key].cues.map((c) => c.text);

/** A site video as it exists on disk right now, or null if the file is missing. */
export function loadVideo(root, key) {
  const video = videos[key];
  const path = join(root, video.file);
  if (!existsSync(path)) return null;
  const buffer = readFileSync(path);
  const probe = probeMp4(buffer);
  if (!probe) throw new Error(`${video.file} is not a readable MP4`);
  return { ...probe, key, bytes: buffer.length, version: createHash('sha256').update(buffer).digest('hex').slice(0, 8), tall: probe.height > probe.width };
}

const stamp = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
};

/** Exact cue times for the videos we made; for any other file, spread the lines across its length. */
export function writeCaptions(root, key, seconds) {
  const made = timings[key];
  let cues = made.cues;
  if (seconds && Math.abs(seconds - made.seconds) > 1) {
    const weights = cues.map((c) => c.text.split(/\s+/).length + 1.5);
    const total = weights.reduce((a, b) => a + b, 0);
    let t = 0.4;
    cues = cues.map((c, i) => {
      const start = t;
      t += (weights[i] / total) * Math.max(seconds - 1, 1);
      return { text: c.text, start, end: t - 0.08 };
    });
  }
  const out = join(root, videos[key].captions);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `WEBVTT\n\n${cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}`).join('\n\n')}\n`);
}

const spoken = (s) => (s < 60 ? `${Math.round(s)} seconds` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} sec`);

export function videoSection(key, clip, { eager = false } = {}) {
  const video = videos[key];
  if (!clip) throw new Error(`${video.file} is missing`);
  const poster = `/${clip.tall ? video.posterTall : video.posterWide}`;
  return `<div class="demo-block${clip.tall ? ' demo-block--tall' : ''}">
    <figure class="demo">
      <p class="video-label"><strong>${video.label}</strong> <span>${spoken(clip.seconds)}</span></p>
      <video class="player" data-video="${key}" controls playsinline preload="${eager ? 'metadata' : 'none'}" ${eager ? '' : 'data-lazy-metadata '}poster="${poster}" width="${clip.width}" height="${clip.height}" aria-label="${esc(video.title)}">
        <source src="/${video.file}?v=${clip.version}" type="video/mp4" />
        <track kind="captions" src="/${video.captions}" srclang="en" label="English" />
        <p>Your browser cannot play this video. <a href="/${video.file}">Download it</a> or read the transcript below.</p>
      </video>
      <figcaption>${video.note}</figcaption>
    </figure>
    <details class="transcript"${clip.tall ? ' open' : ''}>
      <summary>${video.transcriptLabel}</summary>
      <div class="transcript-body">
        ${transcript(key).map((l) => `<p>${esc(l)}</p>`).join('\n        ')}
      </div>
    </details>
    </div>`;
}

export function videoSchema(key, clip, pagePath) {
  const video = videos[key];
  const s = Math.round(clip.seconds);
  return {
    '@type': 'VideoObject',
    '@id': `${site.url}${pagePath}#${key}-video`,
    name: video.title,
    description: video.description,
    thumbnailUrl: [`${site.url}/${clip.tall ? video.posterTall : video.posterWide}`],
    uploadDate: video.uploadDate,
    duration: `PT${s >= 60 ? `${Math.floor(s / 60)}M` : ''}${s % 60}S`,
    contentUrl: `${site.url}/${video.file}`,
    transcript: transcript(key).join(' '),
    inLanguage: 'en-US',
    publisher: { '@id': `${site.url}/#organization` },
  };
}
