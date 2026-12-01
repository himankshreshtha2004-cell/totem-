export type Rect = { left: number; top: number; width: number; height: number };
/** Screen rectangle of the WHOLE video frame when its visible part covers the viewport.
 *  cropTop hides a band at the top of the frame (temporary: the baked-in logo). */
export function coverRect(vw: number, vh: number, srcW: number, srcH: number, cropTop = 0, fx = 0.5, fy = 0.5): Rect {
  const visH = srcH * (1 - cropTop);
  const s = Math.max(vw / srcW, vh / visH);
  const width = srcW * s, height = srcH * s, hidden = cropTop * height;
  const left = Math.min(0, Math.max(vw - width, vw / 2 - fx * width));
  const top = Math.min(-hidden, Math.max(vh - height, vh / 2 - fy * height));
  return { left, top, width, height };
}
