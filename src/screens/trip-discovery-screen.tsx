import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AskCrewFab } from '@/components/chat/ask-crew-fab';
import { AskCrewSheet, type AskCrewSheetHandle } from '@/components/chat/ask-crew-sheet';
import { PerformanceOverlayDropdown } from '@/components/performance/performance-overlay';
import { TripCard } from '@/components/trip/trip-card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTripFeed } from '@/hooks/use-trip-feed';
import type { TripBundle } from '@/types/trip';

export function TripDiscoveryScreen() {
  const { trips, status, error, reload } = useTripFeed();
  const palette = useTheme();
  const sheetRef = useRef<AskCrewSheetHandle>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const openSheet = useCallback(() => sheetRef.current?.open(), []);
  const handleSheetChange = useCallback((index: number) => setIsSheetOpen(index >= 0), []);

  const renderItem: ListRenderItem<TripBundle> = useCallback(
    ({ item }) => <TripCard trip={item} />,
    [],
  );

  const keyExtractor = useCallback((item: TripBundle) => item.id, []);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.brand, { color: palette.text }]}>Crew</Text>
        <Text style={[styles.tagline, { color: palette.textSecondary }]}>
          Discover your next journey
        </Text>
      </View>

      {status === 'loading' && trips.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0B6E6E" />
        </View>
      ) : status === 'error' ? (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: palette.text }]}>{error}</Text>
        </View>
      ) : (
        <FlashList
          data={trips}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={status === 'loading'} onRefresh={reload} tintColor="#0B6E6E" />
          }
        />
      )}

      {!isSheetOpen ? <AskCrewFab onPress={openSheet} /> : null}
      <PerformanceOverlayDropdown />
      <AskCrewSheet ref={sheetRef} onChange={handleSheetChange} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
    color: '#0B6E6E',
  },
  tagline: {
    fontSize: 14,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: 100,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
});
