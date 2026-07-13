import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePerformanceOverlay } from '@/hooks/use-performance-overlay';

export function PerformanceOverlayDropdown() {
  const { toggle, isVisible, metrics } = usePerformanceOverlay();

  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <Pressable
        onPress={toggle}
        style={({ pressed }) => [styles.button, isVisible && styles.active, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Toggle performance overlay">
          {/* <Text> PERF </Text> */}
        <Ionicons name="speedometer-outline" size={20} color={isVisible ? '#fff' : '#0B6E6E'} />
      </Pressable>

      {isVisible ? (
        <View style={styles.panel} pointerEvents="none">
          <Text style={styles.title}>Perf</Text>
          <Text style={styles.line}>FPS {metrics.fps}</Text>
          <Text style={styles.line}>Drops {metrics.frameDrops}</Text>
          <Text style={[styles.line, metrics.jsBusy && styles.busy]}>
            JS {metrics.jsBusy ? 'BUSY' : 'ok'}
          </Text>
          <Text style={styles.line}>p50 {metrics.p50Ms}ms</Text>
          <Text style={styles.line}>p95 {metrics.p95Ms}ms</Text>
          <Text style={styles.line}>worst {metrics.worstMs}ms</Text>
          <Text style={styles.muted}>n={metrics.sampleCount}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    left: 24,
    top: 40,
    zIndex: 20,
    alignItems: 'flex-start',
  },
  button: {
    width: 54,
    height: 54,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(11, 110, 110, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  active: {
    backgroundColor: '#0B6E6E',
    borderColor: '#0B6E6E',
  },
  pressed: {
    opacity: 0.85,
  },
  panel: {
    marginTop: 8,
    backgroundColor: 'rgba(0,0,0,0.78)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 110,
  },
  title: {
    color: '#7DD3C0',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  line: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 17,
  },
  busy: {
    color: '#FF6B6B',
    fontWeight: '700',
  },
  muted: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    marginTop: 4,
    fontFamily: 'monospace',
  },
});
