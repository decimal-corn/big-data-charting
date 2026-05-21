import {
  type DataLoadingWorkerIncomingData,
  MessageType,
} from "@/types/workers.ts";
import { joinTypedArrays } from "@/helpers/array.ts";
import { JS_STRING_LENGTH_LIMIT } from "@/globals.ts";

function getTypedArraysFromLines(
  lines: Array<string>,
): [Uint32Array, Float32Array] {
  if (lines[lines.length - 1] === "") {
    lines.pop();
  }
  const rawX: Uint32Array = new Uint32Array(lines.length);
  const rawY: Float32Array = new Float32Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]) {
      const [x, y] = lines[i].split(",");
      rawX[i] = +x;
      rawY[i] = +y;
    }
  }
  return [rawX, rawY];
}

self.onmessage = (event: MessageEvent<DataLoadingWorkerIncomingData>) => {
  // This worker handles data from the file.

  const { buffer } = event.data;
  const decoder = new TextDecoder();
  let rawX: Uint32Array;
  let rawY: Float32Array;

  let cursor = 0;
  let lastLine = "";
  if (buffer.byteLength > JS_STRING_LENGTH_LIMIT) {
    // This place is tricky. If file is big enough, I cannot read it as is since JS string size is limited.
    // Instead, I read as big chunks as possible, splitting it by lines in place and fill the data.
    // Last line, which is most probably not complete is kept till the next step.
    // It's also impossible to collect all the string lines first and then process it,
    // somehow V8 is not letting me concat above ~70M elements despite the limit of ~4B elements

    const rawXArrays: Array<Uint32Array> = [];
    const rawYArrays: Array<Float32Array> = [];
    do {
      const tmpBuffer: ArrayBuffer = buffer.slice(
        cursor,
        Math.min(cursor + JS_STRING_LENGTH_LIMIT, buffer.byteLength),
      );
      cursor += JS_STRING_LENGTH_LIMIT;
      const text = decoder.decode(tmpBuffer);

      // Thanks history for having different line breaks, it'd be a bit faster otherwise
      const tmpLines = text.split(/\r?\n|\r/);
      if (lastLine) {
        tmpLines[0] = lastLine + tmpLines[0]; // Connect previous incomplete with its remainder
      }
      lastLine = tmpLines.pop() ?? ""; // It's incomplete with high probability
      const result = getTypedArraysFromLines(tmpLines);
      rawXArrays.push(result[0]);
      rawYArrays.push(result[1]);
      self.postMessage({
        type: MessageType.PROGRESS,
        progress: cursor / buffer.byteLength,
      });
    } while (cursor < buffer.byteLength);
    if (lastLine !== "") {
      // Add last line data if any
      const result = getTypedArraysFromLines([lastLine]);
      rawXArrays.push(result[0]);
      rawYArrays.push(result[1]);
    }
    rawX = joinTypedArrays(rawXArrays);
    rawY = joinTypedArrays(rawYArrays);
  } else {
    [rawX, rawY] = getTypedArraysFromLines(
      decoder.decode(buffer).split(/\r?\n|\r/),
    );
  }

  // It kills buffers
  // TS is going crazy, the actual signature is (data, Transferable[])
  self.postMessage(
    {
      type: MessageType.FINISHED,
      rawX,
      rawY,
    },
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    [rawX.buffer, rawY.buffer],
  );
};
