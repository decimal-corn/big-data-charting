import { useCallback, useContext, useEffect, useState } from "react";
import debounce from "lodash.debounce";
import {
  Button,
  Card,
  HStack,
  NumberInput,
  Separator,
  Slider,
  VStack,
  type NumberInputValueChangeDetails,
} from "@chakra-ui/react";
import { DataContext } from "@/contexts/data";
import { DataContextProcessingStage } from "@/types/contexts.ts";

export const Controls = () => {
  const {
    processingStage,
    rawXData,
    isPlaying,
    dataWindow,
    dataStart,
    incrementStep,
    timeInterval,
    setDataWindow,
    setDataStart,
    setIncrementStep,
    setTimeInterval,
    setIsPlaying,
  } = useContext(DataContext);
  const [dataWindowInternal, setDataWindowInternal] = useState(dataWindow);

  useEffect(() => {
    if (dataWindowInternal !== dataWindow) {
      setDataWindowInternal(dataWindow);
    }
    // Intentionally disabling the rule here, since I want internal value
    // to be updated by the external one but not vice versa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataWindow]);

  // useCallback don't know debounce, but it's ok and controlled here
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedChangeDataWindow = useCallback(
    debounce((value: number) => {
      setDataWindow(value);
    }, 300),
    [setDataWindow],
  );

  const onDataWindowChange = (e: NumberInputValueChangeDetails) => {
    const value = +e.value;
    setDataWindowInternal(value);
    debouncedChangeDataWindow(value);
  };

  const slideControlsDisabled = dataWindow === rawXData.length;

  return processingStage >= DataContextProcessingStage.DATA_PROCESSING ? (
    <Card.Root>
      <Card.Body bg="bg.emphasized">
        <VStack width="100%" alignItems="stretch">
          <Slider.Root
            width="100%"
            max={rawXData.length}
            min={0}
            disabled
            value={[dataStart, dataStart + dataWindow]}
          >
            <Slider.Control>
              <Slider.Track>
                <Slider.Range />
              </Slider.Track>
              <Slider.Thumbs />
            </Slider.Control>
          </Slider.Root>
          <HStack align="end" gap={8}>
            <Slider.Root
              defaultValue={[0]}
              min={0}
              max={rawXData.length}
              value={[dataWindowInternal]}
              onValueChange={(e) => setDataWindowInternal(e.value[0])}
              onValueChangeEnd={(e) => setDataWindow(e.value[0])}
              flex={3}
              minWidth={200}
            >
              <HStack justify="space-between">
                <Slider.Label>Data window</Slider.Label>
                <Slider.ValueText />
              </HStack>
              <Slider.Control>
                <Slider.Track>
                  <Slider.Range />
                </Slider.Track>
                <Slider.Thumbs />
              </Slider.Control>
            </Slider.Root>
            <NumberInput.Root
              flex={1}
              min={0}
              max={rawXData.length}
              value={dataWindowInternal + ""}
              onValueChange={onDataWindowChange}
              variant="subtle"
            >
              <NumberInput.Control>
                <NumberInput.IncrementTrigger />
                <NumberInput.DecrementTrigger />
              </NumberInput.Control>
              <NumberInput.Scrubber />
              <NumberInput.Input />
            </NumberInput.Root>
          </HStack>
          <HStack align="end" gap={8}>
            <Slider.Root
              defaultValue={[0]}
              min={0}
              max={rawXData.length - dataWindow}
              value={[dataStart]}
              onValueChange={(e) => setDataStart(e.value[0])}
              flex={3}
              minWidth={200}
              disabled={slideControlsDisabled}
            >
              <HStack justify="space-between">
                <Slider.Label>Data start</Slider.Label>
                <Slider.ValueText />
              </HStack>
              <Slider.Control>
                <Slider.Track>
                  <Slider.Range />
                </Slider.Track>
                <Slider.Thumbs />
              </Slider.Control>
            </Slider.Root>
            <NumberInput.Root
              flex={1}
              min={0}
              max={rawXData.length - dataWindow}
              value={dataStart + ""}
              onValueChange={(e) => setDataStart(+e.value)}
              disabled={slideControlsDisabled}
              variant="subtle"
            >
              <NumberInput.Control>
                <NumberInput.IncrementTrigger />
                <NumberInput.DecrementTrigger />
              </NumberInput.Control>
              <NumberInput.Scrubber />
              <NumberInput.Input />
            </NumberInput.Root>
          </HStack>
          <Separator borderColor="gray.300" flex={1} my={2} />
          <HStack align="end" gap={8}>
            <Slider.Root
              defaultValue={[500]}
              min={16}
              max={10000}
              value={[timeInterval]}
              onValueChange={(e) => setTimeInterval(e.value[0])}
              flex={3}
              minWidth={200}
              disabled={isPlaying || slideControlsDisabled}
            >
              <HStack justify="space-between">
                <Slider.Label>Time interval</Slider.Label>
                <Slider.ValueText />
              </HStack>
              <Slider.Control>
                <Slider.Track>
                  <Slider.Range />
                </Slider.Track>
                <Slider.Thumbs />
              </Slider.Control>
            </Slider.Root>
            <NumberInput.Root
              flex={1}
              min={16}
              max={10000}
              value={timeInterval + ""}
              onValueChange={(e) => setTimeInterval(+e.value)}
              disabled={isPlaying || slideControlsDisabled}
              variant="subtle"
            >
              <NumberInput.Control>
                <NumberInput.IncrementTrigger />
                <NumberInput.DecrementTrigger />
              </NumberInput.Control>
              <NumberInput.Scrubber />
              <NumberInput.Input />
            </NumberInput.Root>
          </HStack>
          <HStack align="end" gap={8}>
            <Slider.Root
              defaultValue={[10]}
              min={1}
              max={10000}
              value={[incrementStep]}
              onValueChange={(e) => setIncrementStep(e.value[0])}
              flex={3}
              minWidth={200}
              disabled={isPlaying || slideControlsDisabled}
            >
              <HStack justify="space-between">
                <Slider.Label>Increment step</Slider.Label>
                <Slider.ValueText />
              </HStack>
              <Slider.Control>
                <Slider.Track>
                  <Slider.Range />
                </Slider.Track>
                <Slider.Thumbs />
              </Slider.Control>
            </Slider.Root>
            <NumberInput.Root
              flex={1}
              min={1}
              max={10000}
              value={incrementStep + ""}
              onValueChange={(e) => setIncrementStep(+e.value)}
              disabled={isPlaying || slideControlsDisabled}
              variant="subtle"
            >
              <NumberInput.Control>
                <NumberInput.IncrementTrigger />
                <NumberInput.DecrementTrigger />
              </NumberInput.Control>
              <NumberInput.Scrubber />
              <NumberInput.Input />
            </NumberInput.Root>
          </HStack>
          <Button
            disabled={slideControlsDisabled}
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? "Stop" : "Start"}
          </Button>
        </VStack>
      </Card.Body>
    </Card.Root>
  ) : null;
};
