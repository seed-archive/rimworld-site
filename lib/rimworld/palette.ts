// The colours of the planet's biomes and of the test colony map's terrain, by
// palette index (0 is nothing).
import BIOME_COLOURS from "./biome-colours.json";

type Rgb = [number, number, number];

// The planet's biomes, in the generator's order (index 0 is nothing): each
// the mean colour of the game's own world map texture for that biome, written
// by the RimWorld generator, lifted by BRIGHTNESS: a texture's mean is darker
// than the planet looks in the game, and the globe's shading darkens it more.
// Our own choice, by eye.
const BRIGHTNESS = 1.35;

export const PALETTE: Rgb[] = [
  [0, 0, 0],
  ...(BIOME_COLOURS as Rgb[]).map(
    (rgb) => rgb.map((c) => Math.min(255, Math.round(c * BRIGHTNESS))) as Rgb,
  ),
];

// A colony map's terrain: deep and shallow water, marsh, sand, soil, rich
// soil, gravel, ice, rock, and the ancient ruins' buildings.
export const TERRAIN_PALETTE: Rgb[] = [
  [0, 0, 0],
  [36, 70, 112],
  [74, 122, 158],
  [92, 104, 72],
  [214, 196, 146],
  [128, 104, 72],
  [88, 70, 46],
  [150, 142, 128],
  [226, 234, 240],
  [96, 94, 92],
  [196, 188, 170],
];

// The colony map's layer of Ancient Danger rects: index 1 a translucent amber
// over the terrain (our own choice).
export const TEMPLE_LAYER: Uint8ClampedArray = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  out.set([230, 150, 60, 110], 4);
  return out;
})();

// The colony map's layer of defensible spots: fertile soil in a half ring of
// rock (1) a pale blue, in a nearly closed ring (2) a stronger one (our own
// choice).
export const DEFENCE_LAYER: Uint8ClampedArray = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  out.set([80, 160, 255, 90], 1 * 4);
  out.set([40, 110, 255, 170], 2 * 4);
  return out;
})();

// The colony map's layer of snow at the start: bands 1 to 4, a quarter of the
// full depth each, white growing more opaque with depth (our own choice).
export const SNOW_LAYER: Uint8ClampedArray = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  [70, 120, 170, 220].forEach((alpha, i) =>
    out.set([250, 252, 255, alpha], (i + 1) * 4),
  );
  return out;
})();

// The colony map's layer of rock chunks: rubble (1) a faint grey, a chunk (2)
// a solid dark grey (our own choice).
export const CHUNKS_LAYER: Uint8ClampedArray = (() => {
  const out = new Uint8ClampedArray(256 * 4);
  out.set([150, 150, 150, 90], 1 * 4);
  out.set([70, 70, 70, 230], 2 * 4);
  return out;
})();

// A palette as the viewers take it: 256 RGBA entries, index 0 transparent.
export function rgba(palette: Rgb[]): Uint8ClampedArray {
  const out = new Uint8ClampedArray(256 * 4);
  palette.forEach(([r, g, b], i) => out.set([r, g, b, i ? 255 : 0], i * 4));
  return out;
}
