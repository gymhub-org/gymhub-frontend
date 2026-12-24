/** Percentage change from `prev` to `curr`; null when there is no base to compare with. */
export const pctChange = (curr: number, prev: number): number | null =>
  prev === 0 ? null : ((curr - prev) / prev) * 100;

const mean = (xs: number[]): number =>
  xs.reduce((s, x) => s + x, 0) / xs.length;

/**
 * Trend of a series: the mean of its second half against the mean of its first
 * half, in percent. Null with fewer than 4 points or a zero baseline, where the
 * comparison would only be noise.
 */
export function halfChange(values: readonly number[]): number | null {
  if (values.length < 4) return null;
  const mid = Math.floor(values.length / 2);
  const first = values.slice(0, mid);
  const second = values.slice(values.length - mid);
  return pctChange(mean(second), mean(first));
}

/**
 * Pearson correlation of two equally long series, in [-1, 1]. Null with fewer
 * than 4 pairs or a series that does not vary (the coefficient is undefined).
 */
export function pearson(
  xs: readonly number[],
  ys: readonly number[],
): number | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 4) return null;
  const mx = mean(xs.slice(0, n));
  const my = mean(ys.slice(0, n));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxx === 0 || syy === 0 ? null : sxy / Math.sqrt(sxx * syy);
}
