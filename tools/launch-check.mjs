/** Lists everything the owner still has to supply or confirm. Exits 1 while anything is open. */
import { site, videos, TODO } from './site.config.mjs';
import { loadVideo } from './lib/video.mjs';
import { root } from './build.mjs';

const open = [];
if (site.bookingUrl === TODO) open.push('bookingUrl: online booking link (or null to hide it)');
for (const [key, value] of Object.entries(site.social)) if (value === TODO) open.push(`social.${key}: page URL (or null to hide it)`);
if (!site.legalReviewed) open.push('legalReviewed: privacy policy and terms still carry the draft notice');
for (const [key, video] of Object.entries(videos)) {
  const clip = loadVideo(root, key);
  if (!clip) { open.push(`${key} video: ${video.file} is missing`); continue; }
  if (clip.bytes > 25 * 1024 * 1024) open.push(`${key} video: over 25 MB, which Cloudflare Pages refuses to deploy. Compress it first`);
  if (!clip.fastStart) open.push(`${key} video: re-save with "ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4" so it starts quickly`);
}
if (open.length) {
  console.log(`Before launch, ${open.length} item(s) are still open:\n${open.map((o) => `  - ${o}`).join('\n')}`);
  process.exit(1);
}
console.log('Nothing left to fill in.');
