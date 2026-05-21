import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import DataWorker from "../../workers/DataWorker.ts?worker";
import type { AlignedData } from "uplot";
import { getArraySlice } from "@/helpers/array.ts";
import { DataContext } from "@/contexts/data/DataContext.tsx";
import { type DataWorkerOutgoingData, MessageType } from "@/types/workers.ts";
import type { Aggregates } from "@/types/aggregates.ts";
import { getAggregates } from "@/helpers/math.ts";
import { DataContextProcessingStage } from "@/types/contexts.ts";
import { DATA_WINDOW_OPTIMAL } from "@/globals.ts";

type WrapperProps = {
  children: ReactNode;
};

export const DataContextWrapper = (props: WrapperProps) => {
  const [processingStage, setProcessingStage] =
    useState<DataContextProcessingStage>(DataContextProcessingStage.NO_FILE);
  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rawXData, setRawXData] = useState<Uint32Array>(new Uint32Array());
  const [rawYData, setRawYData] = useState<Float32Array>(new Float32Array());
  const [sampledXData, setSampledXData] = useState<Uint32Array>(
    new Uint32Array(),
  );
  const [sampledYData, setSampledYData] = useState<Float32Array>(
    new Float32Array(),
  );
  const [sampledYDataHigh, setSampledYDataHigh] = useState<Float32Array>(
    new Float32Array(),
  );
  const [sampledYDataLow, setSampledYDataLow] = useState<Float32Array>(
    new Float32Array(),
  );
  const downSampleRatioRef = useRef<number>(0);
  const [dataWindow, setDataWindow] = useState<number>(0);
  const [dataStart, setDataStart] = useState<number>(0);
  const [timeInterval, setTimeInterval] = useState<number>(500);
  const [incrementStep, setIncrementStep] = useState<number>(10);
  const isPlayingRef = useRef(isPlaying);
  const playingStartRef = useRef<number>(undefined);
  const playingFrameIdRef = useRef<number>(undefined);

  useEffect(() => {
    if (dataStart + dataWindow > rawXData.length) {
      setDataStart(rawXData.length - dataWindow);
    }
  }, [dataStart, dataWindow, rawXData.length]);

  useEffect(() => {
    // The heavy effect, it samples data according to the parameters
    // It sends raw data and window size to the worker to prevent
    // main thread blocking and receives progress updates
    if (rawXData.length === 0) {
      return;
    }
    if (dataWindow > rawXData.length || dataWindow === 0) {
      setDataWindow(Math.min(rawXData.length, DATA_WINDOW_OPTIMAL));
    }
    const worker = new DataWorker();
    const rawXDataForWorker = new Uint32Array(rawXData);
    const rawYDataForWorker = new Float32Array(rawYData);

    worker.onmessage = (e: MessageEvent<DataWorkerOutgoingData>) => {
      const { type } = e.data;
      let downSampleRatio, xData, yData, yDataHigh, yDataLow;
      switch (type) {
        case MessageType.FINISHED:
          ({ downSampleRatio, xData, yData, yDataHigh, yDataLow } = e.data);
          setSampledXData(xData);
          setSampledYData(yData);
          setSampledYDataHigh(yDataHigh);
          setSampledYDataLow(yDataLow);
          downSampleRatioRef.current = downSampleRatio;
          setProcessingStage(DataContextProcessingStage.DONE);
          setProgress(undefined);
          worker.terminate();
          break;
        case MessageType.PROGRESS:
          setProgress(e.data.progress * 100);
          break;
      }
    };
    setProcessingStage(DataContextProcessingStage.DATA_PROCESSING);
    setProgress(0);
    // It kills buffers
    worker.postMessage(
      {
        dataWindow,
        rawXData: rawXDataForWorker,
        rawYData: rawYDataForWorker,
      },
      [rawXDataForWorker.buffer, rawYDataForWorker.buffer],
    );
  }, [dataWindow, rawXData, rawYData]);

  const incrementStepFrameFunc = useCallback(
    (timestamp: DOMHighResTimeStamp) => {
      // Animation frame function. It shifts data start according to the amount of steps added during
      // the time passed (considering dropped frames too).
      // It sends itself to `requestAnimationFrame` to proceed with animation

      if (!isPlayingRef.current) {
        return;
      }
      if (playingStartRef.current === undefined) {
        playingStartRef.current = timestamp;
      }
      const timePassed = timestamp - playingStartRef.current;
      // The amount of whole frames I should add according to the time passed since last frame
      const frameCount = Math.floor(timePassed / timeInterval);
      if (frameCount > 0) {
        // Instead of resetting time to current timestamp I'll reduce it by "unused" time,
        // so if interval is 100 and 120ms passed, I should consider those 20ms next time.
        playingStartRef.current =
          timestamp - (timePassed - frameCount * timeInterval);
        // Since the function is closured on itself, I have to use callback form
        // And it's a good practice anyway if I want to increment state from its current value
        setDataStart((current) => {
          const newStart = current + incrementStep * frameCount;
          if (newStart + dataWindow >= rawXData.length) {
            setIsPlaying(false);
          }
          return newStart;
        });
      }

      playingFrameIdRef.current = window.requestAnimationFrame(
        incrementStepFrameFunc,
      );
    },
    [dataWindow, incrementStep, rawXData.length, timeInterval],
  );

  useEffect(() => {
    // This effect reacts to play state change and updates refs accordingly.
    // It also prevents playing when window is shifted to the end
    isPlayingRef.current = isPlaying;

    if (isPlaying) {
      if (dataStart + dataWindow + incrementStep >= rawXData.length) {
        setIsPlaying(false);
        return;
      }
      playingFrameIdRef.current = window.requestAnimationFrame(
        incrementStepFrameFunc,
      );
    } else {
      if (playingFrameIdRef.current) {
        window.cancelAnimationFrame(playingFrameIdRef.current);
      }
      playingStartRef.current = undefined;
    }
  }, [
    dataStart,
    dataWindow,
    incrementStep,
    incrementStepFrameFunc,
    isPlaying,
    rawXData.length,
  ]);

  const chartData = useMemo<AlignedData>(() => {
    // Calc chart data here. This call is happening each time dataStart is changed,
    // effectively on each frame on animation

    const startIndex = Math.floor(dataStart / downSampleRatioRef.current);

    const endIndex = Math.floor(
      (dataStart + dataWindow) / downSampleRatioRef.current,
    );
    return [
      getArraySlice(sampledXData, startIndex, endIndex),
      getArraySlice(sampledYData, startIndex, endIndex),
      getArraySlice(sampledYDataHigh, startIndex, endIndex), // Will give empty array if sampledYDataHigh is empty
      getArraySlice(sampledYDataLow, startIndex, endIndex), // Will give empty array if sampledYDataLow is empty
    ];
  }, [
    dataWindow,
    dataStart,
    sampledXData,
    sampledYData,
    sampledYDataHigh,
    sampledYDataLow,
  ]);

  const aggregates = useMemo<Aggregates>(() => {
    // Calculating aggregates.
    // Due to the dependency on `dataStart` it happens every animation frame, so should be fast.
    // Actually this is the bottleneck of the app. It passes the `dataWindow` amount of data every time.
    // `getAggregates` is accepting the whole data array and indices, so I'm avoiding copying data here.
    // Min and max could be calculated on downsampled data, since I have Highs and Lows,
    // but calculating average from array of averages is too complex due to different set
    // sizes at the beginning and the end of set, not to mention variance.

    return getAggregates(rawYData, dataStart, dataStart + dataWindow);
  }, [dataStart, dataWindow, rawYData]);

  return (
    <DataContext
      value={{
        rawXData,
        setRawXData,
        rawYData,
        setRawYData,
        aggregates,
        processingStage,
        setProcessingStage,
        progress,
        setProgress,
        isPlaying,
        setIsPlaying,
        chartData,
        dataWindow,
        setDataWindow,
        dataStart,
        setDataStart,
        timeInterval,
        setTimeInterval,
        incrementStep,
        setIncrementStep,
      }}
    >
      {props.children}
    </DataContext>
  );
};
