import "./App.css";
import { Chart } from "./components/chart";
import { DataUpload } from "./components/data-upload";
import { DataContextWrapper } from "./contexts/data";
import { Controls } from "./components/controls";
import { VStack } from "@chakra-ui/react";
import { ErrrorBoundary } from "@/components/error-boundary";

function App() {
  return (
    <ErrrorBoundary>
      <DataContextWrapper>
        <VStack align="stretch">
          <DataUpload />
          <Controls />
          <Chart />
        </VStack>
      </DataContextWrapper>
    </ErrrorBoundary>
  );
}

export default App;
