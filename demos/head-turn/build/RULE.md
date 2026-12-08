# `hair_front` depth derived from the face

The demo's `hair_front` depth sheet is not cut from the depth atlas. It is
derived from the face's depth sheet by the rule below, implemented in
[`derive-face-depth.ts`](./derive-face-depth.ts). The rule paints nothing:
every output level is a level of the face sheet.

Why: measured against the preserved prototype (`../prototype/`), the
prototype's per-vertex depth for the front hair equals its own face depth at
the same painting pixel (median |dz| 0.0008 over 140,760 texels). Over the
opaque face, the prototype's face depth equals the face sheet below minus a
uniform 7.57 world units (sd 0.25, r 0.9998). The hair region of the depth
atlas does not reproduce it, so it is not used for `hair_front`.

## Inputs

- The confirmed depth atlas [`../bundle/depth.jpg`](../bundle/depth.jpg)
  (1992×2000, SHA-256 `c814960c7e40dd1d5573a5e6d6e5d97eefeb309d015dea924359dc87f8e998a0`),
  decoded and resampled bicubic to the 1284×1289 source-atlas grid.
- The face's depth crop of that grid, `[714, 736, 1130, 1257]`
  (left, top, right, bottom), red channel as grey.
- The face's assembled art (`face.png`, 416×521), and the face and
  `hair_front` frames in rig px: face `[214, 187, 416, 521]`,
  `hair_front` `[219, 107, 406, 611]` (x, y, w, h).

The assembled art comes from the approved source layers, which are not in this
repository (see "How to rebuild" in [`../README.md`](../README.md)).

## Rule

1. Place the face sheet and the face art's alpha on a rig-px canvas that is
   the bounding box of the face frame and the `hair_front` frame
   (`[214, 107, 416, 611]`). Outside the face frame the alpha is 0.
2. Apply `extendDepthSilhouette(source, art)` from `@rig-c/parts`
   (`src/depthsheets.ts`). Opaque face texels (alpha 255; alpha > 0 only if
   no texel is 255) keep their level. Every other texel takes the level of
   the nearest opaque face texel (exact Euclidean distance, ties by row-major
   seed order).
3. Cut the `hair_front` frame out of that canvas. The grey PNG is
   `hair_front`'s depth sheet: `near: "white"`, the build's
   `zScale = 109.86819166092819`, and one source naming the face crop.

For this demo the rule finds 162,927 face seeds (alpha 255). The derived
sheet's PNG has SHA-256
`2d7a33a2957bf599e266827b7d426d454c060d9108133930a80464dbe10bb93c`.

## Turn roles

With the derived sheet, the head turn uses these roles, and every other
setting is unchanged:

- `hair_front: "surface"` on the derived sheet;
- `hair_back: "counter"` (`@rig-c/parts` 2.81.0 or later), with head
  `turn.counter: 0.1`;
- `hairpin: "surface"` on its own atlas crop.
