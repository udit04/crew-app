export function percentile(sortedValues: number[], p: number): number {
  if (sortedValues.length === 0) return 0;
  const index = Math.ceil((p / 100) * sortedValues.length) - 1;
  return sortedValues[Math.max(0, Math.min(index, sortedValues.length - 1))];
}

export function computeFpsFromFrameTimeMs(frameTimeMs: number): number {
  if (frameTimeMs <= 0) return 0;
  return Math.round(1000 / frameTimeMs);
}

export function pushSample(samples: number[], value: number, max: number): number[] {
  const next = [...samples, value];
  if (next.length > max) {
    return next.slice(next.length - max);
  }
  return next;
}

export function aggregateFrameStats(frameTimesMs: number[], dropThresholdMs: number) {
  if (frameTimesMs.length === 0) {
    return { fps: 0, frameDrops: 0, p50Ms: 0, p95Ms: 0, worstMs: 0, sampleCount: 0 };
  }

  const sorted = [...frameTimesMs].sort((a, b) => a - b);
  const latest = frameTimesMs[frameTimesMs.length - 1];
  const frameDrops = frameTimesMs.filter((t) => t > dropThresholdMs).length;

  return {
    fps: computeFpsFromFrameTimeMs(latest),
    frameDrops,
    p50Ms: Number(percentile(sorted, 50).toFixed(1)),
    p95Ms: Number(percentile(sorted, 95).toFixed(1)),
    worstMs: Number(sorted[sorted.length - 1].toFixed(1)),
    sampleCount: frameTimesMs.length,
  };
}
