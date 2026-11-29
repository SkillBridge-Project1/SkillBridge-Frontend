/** Condenses daily series cleanly when exceeding maxBars by grouping evenly for readable chart bars. */
export function compactSeries<T extends { date: string; label: string }>(
  points: T[],
  maxBars: number,
  merge: (slice: T[]) => T
): T[] {
  if (points.length <= maxBars || maxBars <= 0) return points;
  const bucketSize = Math.ceil(points.length / maxBars);
  const result: T[] = [];
  for (let i = 0; i < points.length; i += bucketSize) {
    result.push(merge(points.slice(i, i + bucketSize)));
  }
  return result;
}
