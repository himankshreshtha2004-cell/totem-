// Where the cinematic media lives and how it is played.
// To swap in a new (e.g. 1080p or 4K) export of the same video:
//   1. replace media-src/master.mp4 (or pass a path), 2. run `npm run media`, 3. redeploy.
// No code changes are needed: the site reads public/media/manifest.json at runtime.
// To serve media from a CDN instead, run the script, upload public/media/, and set NEXT_PUBLIC_MEDIA_BASE.
export const MEDIA = {
  base: (process.env.NEXT_PUBLIC_MEDIA_BASE ?? 'media').replace(/\/$/, ''),
  // 'auto' uses the video on desktop and the still-frame sequence on touch devices (iOS Safari seeks video poorly)
  mode: (process.env.NEXT_PUBLIC_SCRUB_MODE ?? 'auto') as 'auto' | 'video' | 'frames',
  // how quickly the picture catches up with the scroll position (0–1 per frame at 60 fps)
  smoothing: 0.16,
};
export const mediaUrl = (path: string) => `${MEDIA.base}/${path}`;

export type Manifest = {
  version: number; width: number; height: number; fps: number; duration: number; video: string;
  frames: { count: number; fps: number; width: number; pattern: string; pad: number };
};
