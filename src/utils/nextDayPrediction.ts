import { linearRegressionLine } from "simple-statistics";

export interface RegressionLine {
  m: number;
  b: number;
}

/**
 * Chart points are indexed 0..n-1, one index per interpolated day.
 * A fitted line needs two of those points; one point is only an arbitrary flat line.
 */
const MIN_CHART_DAYS = 2;

/**
 * Value of the detail-page regression line on the day after its last point.
 *
 * The chart fits `linearRegression` to `[dayIndex, value]` and draws
 * `linearRegressionLine(regg)(dayIndex)`. The next day is the next index, `n`.
 *
 * Returns null when that prediction is not a real number (too few days, or a
 * non-finite slope, intercept, or result).
 */
export function predictNextDayValue(
  regg: RegressionLine | null | undefined,
  chartDayCount: number
): number | null {
  if (
    !regg ||
    !Number.isInteger(chartDayCount) ||
    chartDayCount < MIN_CHART_DAYS ||
    !Number.isFinite(regg.m) ||
    !Number.isFinite(regg.b)
  ) {
    return null;
  }

  const predicted = linearRegressionLine(regg)(chartDayCount);
  return Number.isFinite(predicted) ? predicted : null;
}

/**
 * Format a next-day prediction like the other computed figures on the detail
 * page. Non-finite results use the page's existing "Not possible" fallback.
 */
export function formatNextDayPrediction(predicted: number | null): string {
  if (predicted === null || !Number.isFinite(predicted)) {
    return "Not possible";
  }
  const text = predicted.toFixed(2);
  return text === "-0.00" ? "0.00" : text;
}
