### The project is built using React + TypesScript + Vite
### Libraries used are:
 - chakra-ui (+emotion)
 - uPlot (+uplot-react)
 - prettier
 - eslint

### Challenges faced:
 - Restriction of string length in JS
   - Resolved by reading to the buffer and processing partially
 - Restriction of memory usage for arrays
   - Resolved by processing file data directly instead of reading into memory
 - TypedArrays
   - A bit different API in comparison with Array, but higher performance 

### To run the project locally
Prerequisites:
 - PNPM package manager
 - Node.JS

Run:
```shell
pnpm install
```
to install dependencies, and then:
```shell
pnpm dev
```

### To test data display
There's a file `data_points.csv` with 1M data points

To create a bigger dataset, use generator.py:
```shell
python3 generator.py <number of lines> <start number> <file name>
```

## Requirements overview

### Functional requirements
1. The user can select a file from a hard drive.
   - A file upload button is available, along with the indicator of status and a loading spinner
2. After data is read and parsed by your app, it should draw a simple line plot with the following controls
   - Display a window (range) of datapoints
     - The datapoints window is presented by the current range slider (not controlled by the user), 
     "Data window" representing `N`, or size of data window, "Data start" representing `S`, 
     or datapoint index of left edge of the window. Both are controlled by sliders and numeric inputs.
     "Data window" slider changes only after being dropped due to the data processing operation cost
   - User can click the Start button, which increments `S` by `P` every `T` milliseconds
     - "Time interval" and "Increment step" controls represent `T` and `P` correspondingly. 
     The start button starts "animation" and acts as a toggle button.
   - Every change to input parameters should be reflected on the chart
     - Every change is instant except for the "Data window."
3. Additionally, a few aggregates are displayed below the plot: min, max, average, and variance. Aggregates are calculated from the displayed window of data only
   - Aggregates are displayed under the chart

### Technical requirements
 - Limits
   - There will be no more than 100M data points in a file 
     - The app is checked to be able to work on the actual 100M points dataset
   - `T` won’t be lower than 16 (meaning 60 FPS).
     - Min value of "Time interval" slider is 16.
   - There is no limit for N so some form of data downsampling needs to be implemented
     - Downsampling is implemented to display no more than constant [500] points on the screen. Aggregation method - average
 - Performance: both reading data and drawing a plot should be possible without starving JS event queue. 
We expect rendering at least about 60 FPS for `T` = 16, `N` = 1M, and `P` ≤ 10k. For `N` > 1M and `P` ≤ 10k it 
should never go below 30fps.
   - That's the highly questionable one, since it depends on the test machine. Reading and processing are done by workers, so the main thread is not blocked. Data is being pre-aggregated every time the data window is changed, so the processing is required. 
   It's also being done by a worker with proper indication. Rendering itself, due to the data downsampling, is not affected by
   the amount of data. It's effectively the same for every dataset.
 - Data Correctness
   - Calculated aggregates must be correct for the given range.
     - [x] Check
   - When downsampling data, it should be clear to the user what the margin of error is for a given data point, i.e., what is the range of values (min to max) represented by the downsampled point. 
   You can implement it in any way you want, but the market standard is to present the error margin as a shadow
   behind the original series
     - Implemented using a shadow series
