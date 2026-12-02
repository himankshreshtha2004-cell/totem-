#!/usr/bin/env node
// Turns the master video into everything the site needs. Run after replacing the master:
// (first it applies the edit in timeline.json → edit, so a re-export gets the same cut; see README → The edit)
//   npm run media                      (uses media-src/master.mp4)
//   npm run media -- path/to/new.mp4   (any file)
//   npm run media -- --final path/to/upscaled-4k.mp4   (a finished film, e.g. your 4K upscale)
// Needs ffmpeg and ffprobe on your PATH. Output goes to public/media/ and replaces what is there.
//
//  film-<tier>-f<k>.mp4  the film forwards, H.264, no audio. Moving forward, the site PLAYS this (smooth).
//  film-<tier>-r<k>.mp4  the film backwards. Moving back, the site plays this instead of seeking (smooth too).
//                        Each is cut into pieces under 23 MB so every file fits GitHub's 25 MB web upload.
//                        Tiers: hd (desktop: up to 2560×1440 from a 4K source) and sd (phones: 1920×1080).
//                        A 1080p source makes one tier that both use.
//  posters/<id>.webp     one still per section (first paint, reduced motion)
//  manifest.json         sizes, length and the list of pieces the site reads at runtime
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const master = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : join(root, 'media-src', 'master.mp4');
const outArg = process.argv.indexOf('--out');
const out = outArg > -1 ? process.argv[outArg + 1] : join(root, 'public', 'media'); // --out: try a build elsewhere
const timeline = JSON.parse(readFileSync(join(root, 'src', 'config', 'timeline.json'), 'utf8'));
const MAX_PIECE = 23 * 1024 * 1024; // bytes: GitHub's web upload takes files under 25 MB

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
mkdirSync(join(out, 'posters'), { recursive: true });
const tmp = join(out, '..', `_tmp-${process.pid}`);
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const frames = Math.round(duration * fps);

// quality tiers: a 4K (or any > 2400 px) source gives desktop 1440p and phones 1080p; a 1080p source one tier for both
const tiers = width > 2400
  ? [{ id: 'hd', w: 2560, h: Math.round(2560 * height / width / 2) * 2, crf: 24 }, { id: 'sd', w: 1920, h: Math.round(1920 * height / width / 2) * 2, crf: 24 }]
  : [{ id: 'hd', w: width - (width % 2), h: height - (height % 2), crf: 24 }];
// keyframe every half second: playback compresses well, and landing on a chapter's exact frame stays quick
const GOP = Math.round(fps / 2);
const x264 = (crf) => ['-an', '-c:v', 'libx264', '-preset', 'slower', '-tune', 'film', '-crf', String(crf), '-pix_fmt', 'yuv420p',
  '-g', String(GOP), '-keyint_min', String(GOP), '-sc_threshold', '0', '-movflags', '+faststart'];

// encode [a, b) frames of `file` into `outFile`
const piece = (file, a, b, w, h, crf, outFile) =>
  run(['-i', file, '-vf', `trim=start_frame=${a}:end_frame=${b},setpts=PTS-STARTPTS,scale=${w}:${h}:flags=lanczos,setsar=1`, ...x264(crf), outFile]);

// cut a whole film (forwards or backwards) into as few pieces under MAX_PIECE as it takes, on keyframes
const cut = (file, tier, crf, tag) => {
  const whole = join(tmp, `${tier.id}-${tag}-whole.mp4`);
  piece(file, 0, frames, tier.w, tier.h, crf, whole);
  let n = Math.max(1, Math.ceil(statSync(whole).size / (MAX_PIECE * 0.92)));
  for (;;) {
    const per = Math.ceil(frames / n / GOP) * GOP, list = [];
    let ok = true;
    for (let k = 0, a = 0; a < frames; k++, a += per) {
      const b = Math.min(frames, a + per), name = `film-${tier.id}-${tag}${k + 1}.mp4`, f = join(out, name);
      if (n === 1) run(['-i', whole, '-c', 'copy', '-movflags', '+faststart', f]); else piece(file, a, b, tier.w, tier.h, crf, f);
      if (statSync(f).size > MAX_PIECE) ok = false;
      list.push({ src: name, start: +(a / fps).toFixed(6), end: +(b / fps).toFixed(6) });
    }
    if (ok) return list;
    n++; console.log(`  a ${tag} piece was over 23 MB; trying ${n} pieces`);
  }
};

// the film backwards, built in two-second pieces so memory stays small even from a 4K source
const reversed = (tier) => {
  const step = Math.round(fps * 2), parts = [];
  for (let a = 0; a < frames; a += step) {
    const b = Math.min(frames, a + step), f = join(tmp, `${tier.id}-rev-${String(a).padStart(6, '0')}.mp4`);
    run(['-i', src, '-vf', `trim=start_frame=${a}:end_frame=${b},setpts=PTS-STARTPTS,scale=${tier.w}:${tier.h}:flags=lanczos,setsar=1,reverse`,
      '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', f]);
    parts.unshift(f);
  }
  const listFile = join(tmp, `${tier.id}-rev.txt`), whole = join(tmp, `${tier.id}-rev-src.mp4`);
  writeFileSync(listFile, parts.map(p => `file '${p}'`).join('\n'));
  run(['-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', whole]);
  return whole;
};

const manifest = { version: Date.now(), width, height, fps, duration: frames / fps, frames, tiers: {} };
for (const tier of tiers) {
  console.log(`Encoding the ${tier.id} film (${tier.w}x${tier.h}) forwards …`);
  const fwd = cut(src, tier, tier.crf, 'f');
  console.log(`Encoding the ${tier.id} film backwards …`);
  // backwards is only seen in motion, so it can be a little lighter
  const rev = cut(reversed(tier), tier, tier.crf + 2, 'r');
  manifest.tiers[tier.id] = { width: tier.w, height: tier.h, fwd, rev };
  console.log(`  ${tier.id}: ${fwd.length} forward piece(s), ${rev.length} backward piece(s)`);
}
if (!manifest.tiers.sd) manifest.tiers.sd = manifest.tiers.hd;
rmSync(tmp, { recursive: true, force: true });

// section posters (the frame each section freezes on)
console.log('Writing section posters …');
const posterW = Math.min(width, 1920);
for (const s of timeline.sections) {
  let t = s.time;
  if (s.id === 'hero' && timeline.tempMasks?.heroTime != null) t = Math.max(t, timeline.tempMasks.heroTime);
  t = Math.min(t, duration - 0.05);
  run(['-ss', String(t), '-i', src, '-frames:v', '1', '-vf', `scale=${posterW}:-2`, '-c:v', 'libwebp', '-quality', '80', join(out, 'posters', `${s.id}.webp`)]);
}

writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Done: ${Object.keys(manifest.tiers).length} tier(s), ${timeline.sections.length} posters. manifest.json written.`);
