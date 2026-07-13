/** Frame time above this (ms) counts as a drop below ~45 FPS */
export const FRAME_DROP_THRESHOLD_MS = 22.2;

/** Target FPS for idle feed scroll */
export const TARGET_IDLE_FPS = 58;

/** UI metrics bridged to React at most this often */
export const METRICS_BRIDGE_INTERVAL_MS = 300;

/** JS probe: expected tick interval */
export const JS_PROBE_INTERVAL_MS = 100;

/** JS probe: gap above this marks thread busy */
export const JS_BUSY_THRESHOLD_MS = 50;

/** Max frame times kept for percentile stats */
export const MAX_FRAME_SAMPLES = 3600;

/** FlashList vs FlatList threshold */
export const LARGE_LIST_THRESHOLD = 50;

export const SHEET_SNAP_POINTS = ['50%', '100%'] as const;
