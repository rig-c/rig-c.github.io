// Derive hair_front's depth sheet from the face's depth sheet.
// See RULE.md beside this file. No painting: every output level is a face-sheet level, copied
// where the face art is opaque and extended to the nearest opaque face texel
// elsewhere, using Parts' own extendDepthSilhouette over a rig-px canvas that
// covers both frames.
import { extendDepthSilhouette } from "@rig-c/parts/src/depthsheets.ts";
import { newRaster, type Raster } from "@rig-c/parts/src/raster/index.ts";

export type Frame = { x: number; y: number; w: number; h: number };

export type Derivation = {
  sheet: Raster;
  canvas: Frame;
  faceSeeds: number;
  faceSeedRule: "alpha==255" | "alpha>0";
};

/**
 * `faceSheet` and `faceArt` are the face's unpadded depth sheet and assembled art,
 * both `face.w x face.h`, placed at `face` in rig px. Returns a `hair.w x hair.h`
 * grey sheet for the frame `hair`.
 */
export function faceDerivedSheet(faceSheet: Raster, faceArt: Raster, face: Frame, hair: Frame): Derivation {
  const stop = (d: string): never => { throw new Error(`STOP: FACE_DERIVED_DEPTH ${d}`); };
  if (faceSheet.width !== face.w || faceSheet.height !== face.h) stop(`face sheet ${faceSheet.width}x${faceSheet.height} != frame ${face.w}x${face.h}`);
  if (faceArt.width !== face.w || faceArt.height !== face.h) stop(`face art ${faceArt.width}x${faceArt.height} != frame ${face.w}x${face.h}`);
  const x0 = Math.min(face.x, hair.x), y0 = Math.min(face.y, hair.y);
  const x1 = Math.max(face.x + face.w, hair.x + hair.w), y1 = Math.max(face.y + face.h, hair.y + hair.h);
  const canvas: Frame = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  const src = newRaster(canvas.w, canvas.h);
  const art = newRaster(canvas.w, canvas.h); // alpha 0 outside the face frame
  let full = 0, any = 0;
  for (let y = 0; y < face.h; y++) {
    for (let x = 0; x < face.w; x++) {
      const i = (y * face.w + x) * 4;
      const o = ((y + face.y - y0) * canvas.w + (x + face.x - x0)) * 4;
      const v = faceSheet.data[i];
      src.data[o] = v; src.data[o + 1] = v; src.data[o + 2] = v; src.data[o + 3] = 255;
      const a = faceArt.data[i + 3];
      art.data[o + 3] = a;
      if (a === 255) full++;
      if (a > 0) any++;
    }
  }
  if (any === 0) stop("face art has no opaque texel");
  const ext = extendDepthSilhouette(src, art);
  const sheet = newRaster(hair.w, hair.h);
  for (let y = 0; y < hair.h; y++) {
    for (let x = 0; x < hair.w; x++) {
      const v = ext.data[((y + hair.y - y0) * canvas.w + (x + hair.x - x0)) * 4];
      const o = (y * hair.w + x) * 4;
      sheet.data[o] = v; sheet.data[o + 1] = v; sheet.data[o + 2] = v; sheet.data[o + 3] = 255;
    }
  }
  return { sheet, canvas, faceSeeds: full > 0 ? full : any, faceSeedRule: full > 0 ? "alpha==255" : "alpha>0" };
}
