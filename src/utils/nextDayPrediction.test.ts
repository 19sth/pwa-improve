import { linearRegression, linearRegressionLine } from "simple-statistics";
import {
  formatNextDayPrediction,
  predictNextDayValue,
} from "./nextDayPrediction";

describe("predictNextDayValue", () => {
  test("evaluates the same regression line one day past the last chart index", () => {
    const values = [10, 12, 14, 16];
    const regg = linearRegression(values.map((value, index) => [index, value]));
    const lastChartIndex = values.length - 1;

    expect(linearRegressionLine(regg)(lastChartIndex)).toBeCloseTo(16);
    expect(predictNextDayValue(regg, values.length)).toBe(
      linearRegressionLine(regg)(values.length)
    );
    expect(predictNextDayValue(regg, values.length)).toBeCloseTo(18);
    expect(formatNextDayPrediction(predictNextDayValue(regg, values.length))).toBe(
      "18.00"
    );
  });

  test("uses the fitted line rather than the latest actual value", () => {
    const values = [1, 2, 4];
    const regg = linearRegression(values.map((value, index) => [index, value]));

    // slope 1.5, intercept 5/6; next index 3 → 5.333...
    expect(predictNextDayValue(regg, values.length)).toBeCloseTo(5.333333333333333);
    expect(predictNextDayValue(regg, values.length)).not.toBe(values[values.length - 1]);
    expect(formatNextDayPrediction(predictNextDayValue(regg, values.length))).toBe(
      "5.33"
    );
  });

  test("extrapolates a downward line", () => {
    const regg = linearRegression([
      [0, 10],
      [1, 7],
      [2, 4],
    ]);

    expect(predictNextDayValue(regg, 3)).toBeCloseTo(1);
    expect(formatNextDayPrediction(predictNextDayValue(regg, 3))).toBe("1.00");
  });

  test("predicts the same value when the fitted line is flat", () => {
    const regg = linearRegression([
      [0, 8],
      [1, 8],
      [2, 8],
    ]);

    expect(predictNextDayValue(regg, 3)).toBeCloseTo(8);
    expect(formatNextDayPrediction(predictNextDayValue(regg, 3))).toBe("8.00");
  });

  test("does not produce a number when there are too few days for a regression line", () => {
    const singlePoint = linearRegression([[0, 10]]);

    expect(singlePoint).toEqual({ m: 0, b: 10 });
    expect(predictNextDayValue(singlePoint, 1)).toBeNull();
    expect(predictNextDayValue({ m: 1, b: 2 }, 0)).toBeNull();
    expect(predictNextDayValue({ m: 1, b: 2 }, -1)).toBeNull();
    expect(formatNextDayPrediction(predictNextDayValue(singlePoint, 1))).toBe(
      "Not possible"
    );
  });

  test("does not display a non-finite regression", () => {
    const empty = linearRegression([]);

    expect(predictNextDayValue(empty, 0)).toBeNull();
    expect(predictNextDayValue(empty, 4)).toBeNull();
    expect(predictNextDayValue({ m: Number.NaN, b: 1 }, 4)).toBeNull();
    expect(predictNextDayValue({ m: Number.POSITIVE_INFINITY, b: 1 }, 4)).toBeNull();
    expect(predictNextDayValue({ m: 1, b: Number.NaN }, 4)).toBeNull();
    expect(predictNextDayValue(null, 4)).toBeNull();
    expect(predictNextDayValue(undefined, 4)).toBeNull();
    expect(predictNextDayValue({ m: 1, b: 0 }, 2.5)).toBeNull();

    expect(formatNextDayPrediction(predictNextDayValue(empty, 4))).toBe(
      "Not possible"
    );
    expect(formatNextDayPrediction(Number.NaN)).toBe("Not possible");
    expect(formatNextDayPrediction(Number.POSITIVE_INFINITY)).toBe("Not possible");
    expect(formatNextDayPrediction(Number.NEGATIVE_INFINITY)).toBe("Not possible");
  });
});

describe("formatNextDayPrediction", () => {
  test("matches the detail page's two-decimal computed numbers", () => {
    expect(formatNextDayPrediction(12)).toBe("12.00");
    expect(formatNextDayPrediction(12.345)).toBe("12.35");
    expect(formatNextDayPrediction(-1.236)).toBe("-1.24");
  });

  test("does not render negative zero", () => {
    expect(formatNextDayPrediction(-0.001)).toBe("0.00");
    expect(formatNextDayPrediction(-0)).toBe("0.00");
  });
});
