// The game's year: twelve twelfths of five days.
export const TWELFTHS = 12;

// `QuadrumUtility.QuadrumsRangeLabel`'s runs: the growing twelfths (0–11)
// taken from the first of the year onward, each with every growing twelfth
// next to it, wrapping round the year's end, as its first and last twelfth.
// A run that crosses the new year starts before the twelfth that found it.
export function growingRanges(growing: number[]): [number, number][] {
  const left = new Set(growing);
  const runs: [number, number][] = [];
  for (let i = 0; i < TWELFTHS; i++) {
    if (!left.has(i)) {
      continue;
    }
    let start = i;
    while (
      left.has((start + TWELFTHS - 1) % TWELFTHS) &&
      start !== (i + 1) % TWELFTHS
    ) {
      start = (start + TWELFTHS - 1) % TWELFTHS;
    }
    let end = i;
    while (left.has((end + 1) % TWELFTHS) && (end + 1) % TWELFTHS !== start) {
      end = (end + 1) % TWELFTHS;
    }
    for (let k = start; ; k = (k + 1) % TWELFTHS) {
      left.delete(k);
      if (k === end) {
        break;
      }
    }
    runs.push([start, end]);
  }
  return runs;
}
