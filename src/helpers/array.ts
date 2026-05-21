import type { TypedArray } from "uplot";

export function getArraySlice<T extends TypedArray>(
  array: T,
  startIndex: number,
  endIndex: number,
): T {
  const Class = array.constructor as { new (length: number): T };
  if (!array.length) {
    return new Class(0);
  }
  const resultArray = new Class(endIndex - startIndex);
  resultArray.set(array.subarray(startIndex, endIndex));
  return resultArray;
}

export function joinTypedArrays<T extends TypedArray>(arrays: T[]): T {
  // Calculate the total length of the resulting array
  const totalLength = arrays.reduce((sum, arr) => sum + arr.length, 0);

  // Create a new TypedArray of the same type as the first array
  const result = new (arrays[0].constructor as { new (length: number): T })(
    totalLength,
  );

  // Copy each array into the resulting array
  let offset = 0;
  for (const arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }

  return result;
}
