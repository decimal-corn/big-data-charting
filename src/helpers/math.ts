import type { TypedArray } from "uplot";
import type { Aggregates } from "@/types/aggregates.ts";

export function avg(arr: TypedArray) {
  if (arr.length === 0) {
    return 0;
  }

  let average = 0;
  for (let i = 0; i < arr.length; i++) {
    average += (arr[i] - average) / (i + 1);
  }
  return average;
}

export function minmax(arr: TypedArray) {
  if (arr.length === 0) {
    return [0, 0];
  }

  let min = Infinity;
  let max = -Infinity;

  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < min) {
      min = arr[i];
    }
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return [min, max];
}

export function getAggregates(
  arr: TypedArray,
  startIndex: number,
  endIndex: number,
): Aggregates {
  // Calculate aggregates in one run and accept whole array to avoid creating slice in caller method

  const aggregates: Aggregates = {
    avg: 0,
    variance: 0,
    max: -Infinity,
    min: Infinity,
  };
  let avgSq = 0;

  for (let i = startIndex; i < endIndex; i++) {
    if (arr[i] < aggregates.min) {
      aggregates.min = arr[i];
    }
    if (arr[i] > aggregates.max) {
      aggregates.max = arr[i];
    }
    aggregates.avg += (arr[i] - aggregates.avg) / (i + 1);
    avgSq += (arr[i] * arr[i] - avgSq) / (i + 1);
  }
  aggregates.variance = parseFloat(
    (avgSq - aggregates.avg * aggregates.avg).toPrecision(4),
  );
  aggregates.avg = parseFloat(aggregates.avg.toPrecision(4));
  aggregates.min = parseFloat(aggregates.min.toPrecision(4));
  aggregates.max = parseFloat(aggregates.max.toPrecision(4));
  return aggregates;
}
