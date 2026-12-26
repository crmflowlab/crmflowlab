import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { site, video, TODO } from '../site.config.mjs';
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

/** The demo video as it exists on disk right now, or null while the owner has not supplied it. */
export function loadVideo(root) {
  const path = join(root, video.file);
  if (!existsSync(path)) return null;
  const buffer = readFileSync(path);
  const probe = probeMp4(buffer);
  if (!probe) throw new Error(`${video.file} is not a readable MP4`);
  return { ...probe, bytes: buffer.length, tall: probe.height > probe.width };
}

const stamp = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
};

/** Captions from the approved transcript, timed in proportion to the length of each line. */
export function writeCaptions(root, seconds = 46) {
  const lines = video.transcript;
  const weights = lines.map((l) => l.split(/\s+/).length + 1.5);
  const total = weights.reduce((a, b) => a + b, 0);
  const lead = 0.4;
  const span = Math.max(seconds - lead - 0.6, 1);
  let t = lead;
  const cues = lines.map((line, i) => {
    const start = t;
    t += (weights[i] / total) * span;
    return `${i + 1}\n${stamp(start)} --> ${stamp(t - 0.08)}\n${line}`;
  });
  const out = join(root, video.captions);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `WEBVTT\n\n${cues.join('\n\n')}\n`);
}

export function videoSection(clip, { eager = false } = {}) {
  const tall = clip?.tall ?? false;
  const poster = `/${tall ? video.posterTall : video.posterWide}`;
  const [w, h] = clip ? [clip.width, clip.height] : [1280, 720];
  const player = clip
    ? `<video class="player" controls playsinline preload="${eager ? 'metadata' : 'none'}" ${eager ? '' : 'data-lazy-metadata '}poster="${poster}" width="${w}" height="${h}" aria-label="${esc(video.title)}">
        <source src="/${video.file}" type="video/mp4" />
        <track kind="captions" src="/${video.captions}" srclang="en" label="English" default />
        <p>Your browser cannot play this video. <a href="/${video.file}">Download the demo</a> or read the transcript below.</p>
      </video>`
    : `<div class="player player--pending">
        <img src="${poster}" width="1280" height="720" loading="lazy" decoding="async" alt="Demo cover: a missed call on a phone turns into a text conversation and a booked job ticket" />
        <p class="player-note"><strong>Demo video coming soon.</strong> The full transcript is below, and the <a href="/how-it-works#conversation">example conversation</a> shows the same call step by step.</p>
      </div>`;
  return `<div class="demo-block${tall ? ' demo-block--tall' : ''}">
    <figure class="demo">
      ${player}
      <figcaption>Demonstration with a sample company and a sample caller. It is not a client result.</figcaption>
    </figure>
    <details class="transcript"${tall ? ' open' : ''}>
      <summary>Read the full demo transcript</summary>
      <div class="transcript-body">
        ${video.transcript.map((l) => `<p>${esc(l)}</p>`).join('\n        ')}
      </div>
    </details>
    </div>`;
}

export function videoSchema(clip, pagePath) {
  if (!clip) return null; // never describe a file that is not there
  const s = Math.round(clip.seconds);
  return {
    '@type': 'VideoObject',
    '@id': `${site.url}${pagePath}#demo-video`,
    name: video.title,
    description: video.description,
    thumbnailUrl: [`${site.url}/${clip.tall ? video.posterTall : video.posterWide}`],
    uploadDate: video.uploadDate === TODO ? site.published : video.uploadDate,
    duration: `PT${s >= 60 ? `${Math.floor(s / 60)}M` : ''}${s % 60}S`,
    contentUrl: `${site.url}/${video.file}`,
    transcript: video.transcript.join(' '),
    inLanguage: 'en-US',
    publisher: { '@id': `${site.url}/#organization` },
  };
}
