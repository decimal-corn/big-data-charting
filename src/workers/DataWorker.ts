import { getArraySlice } from "@/helpers/array.ts";
import { avg, minmax } from "@/helpers/math.ts";
import {
  type DataWorkerIncomingData,
  type DataWorkerOutgoingData,
  MessageType,
} from "@/types/workers.ts";
import { MAX_DATA_POINTS, PROGRESS_MESSAGE_THRESHOLD } from "@/globals.ts";

// Listen for messages from main thread
self.onmessage = (event: MessageEvent<DataWorkerIncomingData>) => {
  const data = event.data;
  const response: DataWorkerOutgoingData = {
    type: MessageType.FINISHED,
    downSampleRatio: 0,
    xData: new Uint32Array(),
    yData: new Float32Array(),
    yDataHigh: new Float32Array(),
    yDataLow: new Float32Array(),
  };
  let nextProgress = PROGRESS_MESSAGE_THRESHOLD;

  const increment = Math.max(Math.ceil(data.dataWindow / MAX_DATA_POINTS), 1);
  const predictedSize = Math.floor(data.rawXData.length / increment);

  let xData = new Uint32Array(predictedSize);
  let yData = new Float32Array(predictedSize);
  const yDataHigh = new Float32Array(predictedSize);
  const yDataLow = new Float32Array(predictedSize);

  if (data.dataWindow > MAX_DATA_POINTS) {
    for (let i = 0, k = 0; i < data.rawXData.length; i += increment, k++) {
      // This is the main loop for data downsampling. It can take some time,
      // so I'm sending PROGRESS messages from it
      xData[k] = data.rawXData[i];
      const yFrame = getArraySlice(data.rawYData, i, i + increment);
      // The downsample aggregate
      yData[k] = avg(yFrame);
      // Data for error margin display
      const [min, max] = minmax(yFrame);
      yDataHigh[k] = max;
      yDataLow[k] = min;
      if (i >= nextProgress) {
        // Every PROGRESS_MESSAGE_THRESHOLD send PROGRESS message,
        // so main thread can track progress
        self.postMessage({
          type: MessageType.PROGRESS,
          progress: i / data.rawXData.length,
        });
        nextProgress += PROGRESS_MESSAGE_THRESHOLD;
      }
    }
    response.downSampleRatio = increment;
  } else {
    // This means data window is small enough to display <= MAX_DATA_POINTS,
    // so no downsampling is needed, sending data back as is
    xData = data.rawXData;
    yData = data.rawYData;
    response.downSampleRatio = 1;
  }

  response.xData = xData;
  response.yData = yData;
  response.yDataHigh = yDataHigh;
  response.yDataLow = yDataLow;

  // It kills buffers
  // TS is going crazy, the actual signature is (data, Transferable[])
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error
  self.postMessage(response, [
    xData.buffer,
    yData.buffer,
    yDataHigh.buffer,
    yDataLow.buffer,
  ]);
};
