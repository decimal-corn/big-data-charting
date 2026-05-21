export type DataWorkerIncomingData = {
  dataWindow: number;
  rawXData: Uint32Array;
  rawYData: Float32Array;
};

export enum MessageType {
  "PROGRESS",
  "FINISHED",
}

type ProgressMessage = {
  type: MessageType.PROGRESS;
  progress: number;
};

export type DataWorkerOutgoingData =
  | {
      type: MessageType.FINISHED;
      downSampleRatio: number;
      xData: Uint32Array;
      yData: Float32Array;
      yDataHigh: Float32Array;
      yDataLow: Float32Array;
    }
  | ProgressMessage;

export type DataLoadingWorkerIncomingData = {
  buffer: ArrayBuffer;
};

export type DataLoadingWorkerOutgoingData =
  | {
      type: MessageType.FINISHED;
      rawX: Uint32Array;
      rawY: Float32Array;
    }
  | ProgressMessage;
