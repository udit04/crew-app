export type PerformanceMetrics = {
  fps: number;
  frameDrops: number;
  jsBusy: boolean;
  p50Ms: number;
  p95Ms: number;
  worstMs: number;
  sampleCount: number;
};

export const EMPTY_PERFORMANCE_METRICS: PerformanceMetrics = {
  fps: 0,
  frameDrops: 0,
  jsBusy: false,
  p50Ms: 0,
  p95Ms: 0,
  worstMs: 0,
  sampleCount: 0,
};
