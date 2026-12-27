/**
 * Integer percentages of a total that always add up to 100 (largest remainder method):
 * every share is rounded down and the missing points go to the largest fractions, ties to
 * the earlier one. With no data (total 0) every share is 0.
 */
export function toPercentages(values: number[]): number[] {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (!total) return values.map(() => 0);

  const shares = values.map((v) => (v * 100) / total);
  const result = shares.map(Math.floor);
  const missing = 100 - result.reduce((sum, v) => sum + v, 0);

  shares
    .map((share, index) => ({ index, fraction: share - result[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index)
    .slice(0, missing)
    .forEach(({ index }) => {
      result[index] += 1;
    });

  return result;
}
