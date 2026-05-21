import React, { useContext, useRef } from "react";
import {
  Badge,
  type BadgeProps,
  Button,
  Card,
  Center,
  HStack,
  Progress,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { DataContext } from "@/contexts/data";
import DataLoadingWorker from "../../workers/DataLoadingWorker.ts?worker";
import {
  type DataLoadingWorkerOutgoingData,
  MessageType,
} from "@/types/workers.ts";
import { DataContextProcessingStage } from "@/types/contexts.ts";

const BadgeTexts: Record<DataContextProcessingStage, string> = {
  [DataContextProcessingStage.NO_FILE]: "File is not loaded",
  [DataContextProcessingStage.FILE_READING]: "Reading file",
  [DataContextProcessingStage.FILE_PROCESSING]: "Processing file",
  [DataContextProcessingStage.DATA_PROCESSING]: "Processing data",
  [DataContextProcessingStage.DONE]: "Data is loaded",
};

const BadgeColors: Record<
  DataContextProcessingStage,
  BadgeProps["colorPalette"]
> = {
  [DataContextProcessingStage.NO_FILE]: "orange",
  [DataContextProcessingStage.FILE_READING]: "blue",
  [DataContextProcessingStage.FILE_PROCESSING]: "blue",
  [DataContextProcessingStage.DATA_PROCESSING]: "blue",
  [DataContextProcessingStage.DONE]: "green",
};

export const DataUpload = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    setRawXData,
    setRawYData,
    processingStage,
    setProcessingStage,
    dataWindow,
    dataStart,
    setDataWindow,
    setDataStart,
    progress,
    setProgress,
  } = useContext(DataContext);
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setProcessingStage(DataContextProcessingStage.FILE_READING);
    setProgress(0);
    const uploadedFile = event.target.files?.[0] ?? null;
    if (uploadedFile) {
      const reader = new FileReader();
      reader.onprogress = (event: ProgressEvent) => {
        setProgress((event.loaded / event.total) * 100);
      };
      reader.onload = () => {
        setProgress(0);
        setProcessingStage(DataContextProcessingStage.FILE_PROCESSING);

        const buffer = reader.result as ArrayBuffer;
        const worker = new DataLoadingWorker();

        worker.onmessage = (e: MessageEvent<DataLoadingWorkerOutgoingData>) => {
          let rawX, rawY;
          switch (e.data.type) {
            case MessageType.FINISHED:
              ({ rawX, rawY } = e.data);
              setRawXData(rawX);
              setRawYData(rawY);
              setProcessingStage(DataContextProcessingStage.DATA_PROCESSING);
              if (dataWindow === 0) {
                setDataWindow(Math.min(rawX.length, 100000));
              }
              if (dataStart > 0 && dataStart + dataWindow > rawX.length) {
                setDataStart(0);
              }
              setProgress(undefined);
              worker.terminate();
              break;

            case MessageType.PROGRESS:
              setProgress(e.data.progress * 100);
              break;
          }
        };
        // It kills buffer
        worker.postMessage({ buffer }, [buffer]);
      };
      reader.readAsArrayBuffer(uploadedFile);
    }
  };

  return (
    <Card.Root>
      <Card.Header>
        <Center>
          <Text fontSize="4xl">Big data charting</Text>
        </Center>
      </Card.Header>
      <Card.Body bg="bg.emphasized">
        <input
          type="file"
          accept="text/csv"
          onChange={handleFileChange}
          className="mb-4"
          hidden
          ref={inputRef}
        />
        <HStack align="stretch">
          <Button onClick={() => inputRef.current!.click()}>Select file</Button>
          <Badge
            size="md"
            variant="solid"
            colorPalette={BadgeColors[processingStage]}
          >
            {processingStage !== DataContextProcessingStage.DONE &&
              processingStage !== DataContextProcessingStage.NO_FILE && (
                <Spinner alignSelf="center" />
              )}
            {BadgeTexts[processingStage]}
          </Badge>

          {progress !== undefined && (
            <Progress.Root
              colorPalette="green"
              alignSelf="center"
              size="lg"
              defaultValue={0}
              minWidth={200}
              value={progress}
            >
              <Progress.Track>
                <Progress.Range />
              </Progress.Track>
            </Progress.Root>
          )}
        </HStack>
      </Card.Body>
    </Card.Root>
  );
};
