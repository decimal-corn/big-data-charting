// An optimal data window to display. For datasets smaller than this value, total number of data points will be set
export const DATA_WINDOW_OPTIMAL = 1000000;

// JS V8 limit for string length. Minimal possible limit is used. Can be set to lower values,
// which should not affect file reading speed.
// Minimal limit for 32-bit systems
export const JS_STRING_LENGTH_LIMIT = 2 ** 28 - 16;

// Amount of data points to simultaneously display in data window. If data window is larger than this
// value, downsampling will be applied.
export const MAX_DATA_POINTS = 500;

// Amount of data points to pass before sending progress message from worker.
// Low values will spam main thread, high values will decrease progress precision.
export const PROGRESS_MESSAGE_THRESHOLD = 1000;
