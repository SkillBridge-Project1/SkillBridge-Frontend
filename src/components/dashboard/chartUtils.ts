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

/**
 * SVG path for one column that grows up from `baseline`: rounded top corners and a
 * square base, so the bar sits flat on the axis. A zero height draws nothing.
 */
export function columnPath(
  x: number,
  baseline: number,
  width: number,
  height: number,
  radius = 4
): string {
  if (height <= 0) return `M${x},${baseline}Z`;
  const r = Math.min(radius, width / 2, height);
  const top = baseline - height;
  return [
    `M${x},${baseline}`,
    `V${top + r}`,
    `A${r},${r} 0 0 1 ${x + r},${top}`,
    `H${x + width - r}`,
    `A${r},${r} 0 0 1 ${x + width},${top + r}`,
    `V${baseline}`,
    'Z',
  ].join(' ');
}
