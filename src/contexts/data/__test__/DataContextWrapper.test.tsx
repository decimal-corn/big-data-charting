import { describe, expect } from "vitest";
import { act, render, waitFor } from "@testing-library/react";
import { DataContext, DataContextWrapper } from "@/contexts/data";
import {
  createRef,
  forwardRef,
  type ReactNode,
  useContext,
  useImperativeHandle,
} from "react";
import { DataContextProcessingStage } from "@/types/contexts.ts";

/**
 * NOTE: If data is being set to test context, it should wait for data to be processed.
 * Looks like Workers implementation in Vitest requires previous worker to terminate before spawning it again.
 */

const getRandomUIntData = (size: number): Uint32Array => {
  const retVal = new Uint32Array(size);
  for (let i = 0; i < size; i++) {
    retVal[i] = Math.floor(Math.random() * size);
  }
  return retVal;
};

const getRandomFloatData = (size: number): Float32Array => {
  const retVal = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    retVal[i] = Math.random() * 100;
  }
  return retVal;
};

const TestComponent = forwardRef((_: unknown, ref) => {
  const {
    rawXData,
    setRawXData,
    rawYData,
    setRawYData,
    dataWindow,
    setDataWindow,
    dataStart,
    setDataStart,
    processingStage,
    aggregates,
    chartData,
  } = useContext(DataContext);
  useImperativeHandle(ref, () => ({
    rawXData() {
      return rawXData;
    },
    setRawXData(value: Parameters<typeof setRawXData>[0]) {
      setRawXData(value);
    },
    rawYData() {
      return rawYData;
    },
    setRawYData(value: Parameters<typeof setRawYData>[0]) {
      setRawYData(value);
    },
    dataWindow() {
      return dataWindow;
    },
    setDataWindow(value: Parameters<typeof setDataWindow>[0]) {
      setDataWindow(value);
    },
    chartData() {
      return chartData;
    },
    processingStage() {
      return processingStage;
    },
    aggregates() {
      return aggregates;
    },
  }));
  return <></>;
});

describe("DataContextWrapper", () => {
  const renderFunction = (ui: ReactNode = null) => {
    return render(<DataContextWrapper>{ui}</DataContextWrapper>);
  };

  test("renders without crashing", () => {
    renderFunction();
  });

  test("aggregates work", async () => {
    const xData = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const yData = [1, 2, 3, 2, 3, 4, 4, 5, 3, 7, 3];
    const ref = createRef();
    renderFunction(<TestComponent ref={ref} />);
    act(() => {
      ref.current!.setRawXData(new Uint32Array(xData));
      ref.current!.setRawYData(new Uint32Array(yData));
      ref.current!.setDataWindow(xData.length);
    });
    await waitFor(
      () =>
        expect(ref.current!.processingStage()).toEqual(
          DataContextProcessingStage.DONE,
        ),
      { timeout: 3000 },
    );
    expect(ref.current!.rawXData()).toEqual(new Uint32Array(xData));
    expect(ref.current!.rawYData()).toEqual(new Uint32Array(yData));
    const aggregates = ref.current!.aggregates();
    expect(aggregates.min).toEqual(1);
    expect(aggregates.max).toEqual(7);
    expect(aggregates.avg).toEqual(3.364);
    expect(aggregates.variance).toEqual(2.413);
  });

  test("context works", async () => {
    const xData = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const yData = [1, 2, 3, 2, 3, 4, 4, 5, 3, 7, 3];
    const ref = createRef();
    renderFunction(<TestComponent ref={ref} />);
    act(() => {
      ref.current!.setRawXData(new Uint32Array(xData));
      ref.current!.setRawYData(new Uint32Array(yData));
    });
    await waitFor(() =>
      expect(ref.current!.processingStage()).toEqual(
        DataContextProcessingStage.DONE,
      ),
    );
    expect(ref.current!.rawXData()).toEqual(new Uint32Array(xData));
    expect(ref.current!.rawYData()).toEqual(new Uint32Array(yData));
  });

  test("data downsampling", async () => {
    const xData = getRandomUIntData(10000);
    const yData = getRandomFloatData(10000);
    const ref = createRef();
    renderFunction(<TestComponent ref={ref} />);
    act(() => {
      ref.current!.setRawXData(new Uint32Array(xData));
      ref.current!.setRawYData(new Uint32Array(yData));
      ref.current!.setDataWindow(1000);
    });
    await waitFor(() =>
      expect(ref.current!.processingStage()).toEqual(
        DataContextProcessingStage.DONE,
      ),
    );
    expect(ref.current!.rawXData().length).toEqual(10000);
    expect(ref.current!.rawYData().length).toEqual(10000);
    expect(ref.current!.dataWindow()).toEqual(1000);
    const chartData = ref.current!.chartData();
    // Data window is 10% which is 1000 which is 2 times bigger the amount of points for the screen, so downsample ratio is 2
    expect(chartData[0].length).toEqual(500);
    expect(chartData[0][0]).toEqual(xData[0]); // First X point
    expect(chartData[0][2]).toEqual(xData[4]); // First X point
    expect(chartData[0][6]).toEqual(xData[12]); // First X point
  });
});
