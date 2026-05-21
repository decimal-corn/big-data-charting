import { useContext } from "react";
import UPlotReact from "uplot-react";
import { Badge, Box, Card, Center, Spinner } from "@chakra-ui/react";
import uPlot from "uplot";
import "uplot/dist/uPlot.min.css";
import { DataContext } from "@/contexts/data";
import { DataContextProcessingStage } from "@/types/contexts.ts";

const opts: uPlot.Options = {
  title: "Chart",
  id: "chart1",
  class: "chart1",
  width: 1200,
  height: 600,
  scales: {
    x: {
      time: false,
    },
  },
  axes: [
    {
      space: 100,
    },
  ],
  legend: {
    show: false,
  },
  series: [
    {},
    {
      spanGaps: false,
      stroke: "red",
      width: 1,
    },
    {},
    {},
  ],
  bands: [
    {
      series: [2, 3],
      fill: "rgba(0,0,0,.15)",
    },
  ],
};

export const Chart = () => {
  const { chartData, processingStage, aggregates } = useContext(DataContext);

  return (
    processingStage >= DataContextProcessingStage.DATA_PROCESSING && (
      <Card.Root>
        <Card.Body>
          <Center>
            <UPlotReact data={chartData} options={opts} />
            {processingStage !== DataContextProcessingStage.DONE && (
              <Box pos="absolute" inset="0" bg="bg/80">
                <Center h="full">
                  <Spinner color="teal.500" />
                </Center>
              </Box>
            )}
          </Center>
        </Card.Body>
        <Card.Footer>
          <Badge minWidth={120} textAlign="center" variant="solid">
            Avg: {aggregates.avg}
          </Badge>
          <Badge minWidth={120} textAlign="center" variant="solid">
            Variance: {aggregates.variance}
          </Badge>
          <Badge minWidth={120} textAlign="center" variant="solid">
            Min: {aggregates.min}
          </Badge>
          <Badge minWidth={120} textAlign="center" variant="solid">
            Max: {aggregates.max}
          </Badge>
        </Card.Footer>
      </Card.Root>
    )
  );
};
