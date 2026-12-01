#!/usr/bin/env node
// Turns the master video into everything the site needs. Run after replacing the master:
// (first it applies the edit in timeline.json → edit, so a re-export gets the same cut; see README → The edit)
//   npm run media                      (uses media-src/master.mp4)
//   npm run media -- path/to/new.mp4   (any file)
// Needs ffmpeg and ffprobe on your PATH. Output goes to public/media/ and replaces what is there.
//
//  scrub.mp4        H.264, no audio, a keyframe every 4 frames so seeking is instant (desktop)
//  frames/NNNN.webp 12 fps still frames, 720 px wide (phones; iOS Safari seeks video poorly)
//  posters/<id>.webp one full-size still per section (first paint, reduced motion)
//  manifest.json    size, length and frame info the site reads at runtime
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const master = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : join(root, 'media-src', 'master.mp4');
const out = join(root, 'public', 'media');
const timeline = JSON.parse(readFileSync(join(root, 'src', 'config', 'timeline.json'), 'utf8'));
const FRAME_FPS = 12, FRAME_W = 720, MAX_W = 3840;

const run = (args) => execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...args], { stdio: 'inherit' });

// 0. the edit (timeline.json → edit). The film is a chain of segments (your own shots and stretches of the master),
//    each joined to the next by a short crossfade, at `size`. The joined film is also saved as
//    media-src/final-edit.mp4 (with sound): that is the file to upscale. After upscaling, run
//    `npm run media -- --final path/to/upscaled.mp4` to skip the edit and use it as is.
const E = timeline.edit;
const finalArg = process.argv.indexOf('--final');
let src = master;
if (finalArg > -1) {
  src = process.argv[finalArg + 1];
  console.log(`Using the finished film as is: ${src}`);
} else if (E) {
  const [W, H] = E.size, fps = E.fps;
  const info = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,nb_read_frames,r_frame_rate', '-of', 'json', f]).toString()).streams;
  const segs = E.segments.map(sg => {
    const file = join(root, sg.file), st = info(file), v = st.find(x => x.codec_type === 'video');
    const [a, b] = v.r_frame_rate.split('/').map(Number), full = Number(v.nb_read_frames) / (a / b);
    const from = sg.from ?? 0, to = sg.to ?? full;
    return { file, from, len: to - from, audio: st.some(x => x.codec_type === 'audio') };
  });
  const args = [], parts = [];
  segs.forEach((sg, k) => {
    args.push('-ss', String(sg.from), '-t', String(sg.len), '-i', sg.file);
    parts.push(`[${k}:v]scale=${W}:${H}:flags=lanczos,setsar=1,fps=${fps},format=yuv420p,settb=AVTB[v${k}]`);
  });
  let last = 'v0', acc = segs[0].len;
  const audio = segs.every(sg => sg.audio);
  let alast = '0:a';
  segs.slice(1).forEach((sg, n) => {
    const k = n + 1, j = E.joins[n], off = (acc - j.duration).toFixed(4);
    parts.push(`[${last}][v${k}]xfade=transition=${j.type}:duration=${j.duration}:offset=${off}[x${k}]`);
    if (audio) parts.push(`[${alast}]aresample=48000[a${k}p];[${k}:a]aresample=48000[a${k}q];[a${k}p][a${k}q]acrossfade=d=${j.duration}[a${k}]`);
    console.log(`  join ${k}: ${j.type} ${j.duration} s at ${off} s`);
    last = `x${k}`; alast = `a${k}`; acc += sg.len - j.duration;
  });
  console.log(`Editing ${segs.length} segments into a ${acc.toFixed(2)} s film at ${W}x${H} …`);
  const finalFile = join(root, 'media-src', 'final-edit.mp4');
  run([...args, '-filter_complex', parts.join(';'), '-map', `[${last}]`, ...(audio ? ['-map', `[${alast}]`, '-c:a', 'aac', '-b:a', '192k'] : ['-an']),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', finalFile]);
  src = finalFile;
}
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', src]).toString());
const { width, height, r_frame_rate } = probe.streams[0];
const [fn, fd] = r_frame_rate.split('/').map(Number);
const fps = fn / (fd || 1), duration = Number(probe.format.duration);
console.log(`Source: ${width}x${height}, ${fps.toFixed(2)} fps, ${duration.toFixed(2)} s`);

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'frames'), { recursive: true });
mkdirSync(join(out, 'posters'), { recursive: true });

// 1. scrub video: short GOP, no B-frame reordering surprises, fast start, no audio
const scale = width > MAX_W ? `scale=${MAX_W}:-2` : 'scale=trunc(iw/2)*2:trunc(ih/2)*2';
// CRF 30 at 1080p and up looks the same as 24 on this footage (SSIM 0.986 vs the edit) at half the size,
// which keeps scrub.mp4 (about 19 MB at 1080p) well under GitHub's 50 MB warning
const crf = width >= 3000 ? '32' : width >= 1900 ? '30' : '24';
console.log('Encoding scrub.mp4 …');
run(['-i', src, '-an', '-vf', scale, '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p',
  '-g', '4', '-keyint_min', '4', '-sc_threshold', '0', '-bf', '0', '-movflags', '+faststart', join(out, 'scrub.mp4')]);

// 2. frame sequence for phones
console.log('Writing phone frames …');
run(['-i', src, '-vf', `fps=${FRAME_FPS},scale=${FRAME_W}:-2`, '-c:v', 'libwebp', '-quality', '72', '-compression_level', '5', join(out, 'frames', '%04d.webp')]);
const frameCount = readdirSync(join(out, 'frames')).filter(f => f.endsWith('.webp')).length;

// 3. section posters (the frame each section freezes on)
console.log('Writing section posters …');
const posterW = Math.min(width, 1920);
for (const s of timeline.sections) {
  let t = s.time;
  if (s.id === 'hero' && timeline.tempMasks?.heroTime != null) t = Math.max(t, timeline.tempMasks.heroTime);
  t = Math.min(t, duration - 0.05);
  run(['-ss', String(t), '-i', src, '-frames:v', '1', '-vf', `scale=${posterW}:-2`, '-c:v', 'libwebp', '-quality', '80', join(out, 'posters', `${s.id}.webp`)]);
}

const manifest = { version: Date.now(), width, height, fps, duration, video: 'scrub.mp4',
  frames: { count: frameCount, fps: FRAME_FPS, width: FRAME_W, pattern: 'frames/{n}.webp', pad: 4 } };
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Done: ${frameCount} phone frames, ${timeline.sections.length} posters. manifest.json written.`);
