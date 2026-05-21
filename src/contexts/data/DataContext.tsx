import { createContext } from "react";
import type { AlignedData } from "uplot";
import type { Aggregates } from "@/types/aggregates.ts";
import { DataContextProcessingStage } from "@/types/contexts.ts";

type DataContextProps = {
  rawXData: Uint32Array;
  setRawXData: (value: Uint32Array) => void;
  rawYData: Float32Array;
  setRawYData: (value: Float32Array) => void;
  aggregates: Aggregates;
  processingStage: DataContextProcessingStage;
  setProcessingStage: (value: DataContextProcessingStage) => void;
  progress: number | undefined;
  setProgress: (value: number | undefined) => void;
  isPlaying: boolean;
  setIsPlaying: (value: boolean) => void;
  dataWindow: number;
  setDataWindow: (value: number) => void;
  dataStart: number;
  setDataStart: (value: number) => void;
  timeInterval: number;
  setTimeInterval: (_: number) => void;
  incrementStep: number;
  setIncrementStep: (_: number) => void;
  chartData: AlignedData;
};

export const DataContext = createContext<DataContextProps>({
  rawXData: new Uint32Array([]),
  setRawXData: () => {},
  rawYData: new Float32Array(),
  setRawYData: () => {},
  aggregates: {
    avg: 0,
    variance: 0,
    min: 0,
    max: 0,
  },
  processingStage: DataContextProcessingStage.NO_FILE,
  setProcessingStage: () => {},
  progress: 0,
  setProgress: () => {},
  isPlaying: false,
  setIsPlaying: () => {},
  dataWindow: 0,
  setDataWindow: () => {},
  dataStart: 0,
  setDataStart: () => {},
  timeInterval: 500,
  setTimeInterval: () => {},
  incrementStep: 10,
  setIncrementStep: () => {},
  chartData: [[], [], [], []],
});
