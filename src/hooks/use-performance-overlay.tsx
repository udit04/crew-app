import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useFrameCallback, useSharedValue, runOnJS } from 'react-native-reanimated';

import {
  FRAME_DROP_THRESHOLD_MS,
  JS_BUSY_THRESHOLD_MS,
  JS_PROBE_INTERVAL_MS,
  MAX_FRAME_SAMPLES,
  METRICS_BRIDGE_INTERVAL_MS,
} from '@/constants/performance';
import { EMPTY_PERFORMANCE_METRICS, type PerformanceMetrics } from '@/types/performance';
import { aggregateFrameStats } from '@/utils/frame-stats';

type PerformanceOverlayContextValue = {
  isVisible: boolean;
  toggle: () => void;
  metrics: PerformanceMetrics;
};

const PerformanceOverlayContext = createContext<PerformanceOverlayContextValue | null>(null);

function PerformanceMonitor({ onMetrics }: { onMetrics: (m: PerformanceMetrics) => void }) {
  const frameTimes = useSharedValue<number[]>([]);
  const lastBridgeAt = useSharedValue(0);

  const bridgeMetrics = useCallback(
    (samples: number[]) => {
      const stats = aggregateFrameStats(samples, FRAME_DROP_THRESHOLD_MS);
      onMetrics({ ...stats, jsBusy: false });
    },
    [onMetrics],
  );

  useFrameCallback((frameInfo) => {
    'worklet';
    const delta = frameInfo.timeSincePreviousFrame;
    if (delta != null && delta > 0 && delta < 1000) {
      const samples = frameTimes.value;
      const next = [...samples, delta];
      frameTimes.value =
        next.length > MAX_FRAME_SAMPLES ? next.slice(next.length - MAX_FRAME_SAMPLES) : next;
    }

    const now = frameInfo.timestamp;
    if (now - lastBridgeAt.value >= METRICS_BRIDGE_INTERVAL_MS) {
      lastBridgeAt.value = now;
      runOnJS(bridgeMetrics)(frameTimes.value);
    }
  });

  return null;
}

export function PerformanceOverlayProvider({ children }: { children: ReactNode }) {
  const [isVisible, setIsVisible] = useState(false);
  const [metrics, setMetrics] = useState<PerformanceMetrics>(EMPTY_PERFORMANCE_METRICS);
  const jsBusyRef = useRef(false);
  const lastTickRef = useRef(Date.now());

  const toggle = useCallback(() => setIsVisible((v) => !v), []);

  const handleMetrics = useCallback((partial: PerformanceMetrics) => {
    setMetrics((prev) => ({ ...partial, jsBusy: jsBusyRef.current }));
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      const gap = now - lastTickRef.current;
      jsBusyRef.current = gap > JS_BUSY_THRESHOLD_MS + JS_PROBE_INTERVAL_MS;
      lastTickRef.current = now;
      setMetrics((prev) => ({ ...prev, jsBusy: jsBusyRef.current }));
    }, JS_PROBE_INTERVAL_MS);

    return () => clearInterval(id);
  }, []);

  const value = useMemo(
    () => ({ isVisible, toggle, metrics }),
    [isVisible, toggle, metrics],
  );

  return (
    <PerformanceOverlayContext.Provider value={value}>
      <PerformanceMonitor onMetrics={handleMetrics} />
      {children}
    </PerformanceOverlayContext.Provider>
  );
}

export function usePerformanceOverlay(): PerformanceOverlayContextValue {
  const ctx = useContext(PerformanceOverlayContext);
  if (!ctx) {
    throw new Error('usePerformanceOverlay must be used within PerformanceOverlayProvider');
  }
  return ctx;
}
