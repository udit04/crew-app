import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo, useCallback, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { TripBundle, TripHighlight } from '@/types/trip';
import { formatPrice } from '@/utils/delay';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  sun: 'sunny-outline',
  map: 'map-outline',
  camera: 'camera-outline',
  food: 'restaurant-outline',
  hike: 'walk-outline',
  boat: 'boat-outline',
  culture: 'library-outline',
  spa: 'leaf-outline',
};

type TripCardProps = {
  trip: TripBundle;
};

function HighlightItem({ item, textColor, mutedColor }: { item: TripHighlight; textColor: string; mutedColor: string }) {
  const iconName = ICON_MAP[item.icon] ?? 'ellipse-outline';
  return (
    <View style={styles.highlightItem}>
      <View style={styles.highlightIconWrap}>
        <Ionicons name={iconName} size={18} color={mutedColor} />
      </View>
      <Text style={[styles.highlightDay, { color: mutedColor }]}>Day {item.day}</Text>
      <Text style={[styles.highlightText, { color: textColor }]} numberOfLines={2}>
        {item.text}
      </Text>
    </View>
  );
}

function TripCardComponent({ trip }: TripCardProps) {
  const palette = useTheme();
  const [expanded, setExpanded] = useState(false);

  const toggleExpanded = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((v) => !v);
  }, []);

  const renderHighlight = useCallback(
    ({ item }: { item: TripHighlight }) => (
      <HighlightItem item={item} textColor={palette.text} mutedColor={palette.textSecondary} />
    ),
    [palette.text, palette.textSecondary],
  );

  const badgeColor =
    trip.tripType === 'Villa' ? '#0B6E6E' : trip.tripType === 'Experience' ? '#C45C26' : '#1A5F7A';

  return (
    <View style={[styles.card, { backgroundColor: palette.backgroundElement }]}>
      <Image
        source={{ uri: trip.imageUrl }}
        style={styles.heroImage}
        contentFit="cover"
        transition={200}
        cachePolicy={'memory-disk'}
        recyclingKey={trip.id}
        placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
      />
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={[styles.destination, { color: palette.text }]}>{trip.destination}</Text>
          <View style={[styles.badge, { backgroundColor: badgeColor }]}>
            <Text style={styles.badgeText}>{trip.tripType}</Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <Text style={[styles.price, { color: palette.text }]}>{formatPrice(trip.price)}</Text>
          <Text style={[styles.meta, { color: palette.textSecondary }]}>
            {trip.duration} · ★ {trip.rating.toFixed(1)}
          </Text>
        </View>
        <Pressable
          onPress={toggleExpanded}
          style={({ pressed }) => [styles.detailsToggle, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Collapse details' : 'Expand details'}>
          <Text style={[styles.detailsLabel, { color: '#0B6E6E' }]}>
            {expanded ? 'Hide details' : 'Details'}
          </Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color="#0B6E6E"
          />
        </Pressable>
        {expanded ? (
          <FlatList
            data={trip.highlights}
            keyExtractor={(h) => `${trip.id}-day-${h.day}`}
            renderItem={renderHighlight}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.highlightsList}
          />
        ) : null}
      </View>
    </View>
  );
}

export const TripCard = memo(TripCardComponent);

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    overflow: 'hidden',
    marginBottom: Spacing.three,
  },
  heroImage: {
    width: '100%',
    height: 200,
  },
  body: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  destination: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half + 2,
    borderRadius: Spacing.one,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
  },
  meta: {
    fontSize: 13,
  },
  detailsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    alignSelf: 'flex-start',
    paddingVertical: Spacing.one,
  },
  detailsLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
  highlightsList: {
    gap: Spacing.two,
    paddingTop: Spacing.one,
  },
  highlightItem: {
    width: 160,
    padding: Spacing.two,
    borderRadius: Spacing.two,
    backgroundColor: 'rgba(11, 110, 110, 0.08)',
    gap: Spacing.one,
  },
  highlightIconWrap: {
    marginBottom: Spacing.half,
  },
  highlightDay: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  highlightText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
