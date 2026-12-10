import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PlaceImage } from './PlaceImage';
import { COLORS } from '../theme';
import { formatRouteDuration } from '../utils/routePlanning';
import type { ResolvedRoutePackage } from '../utils/routePlanning';

type Props = {
  item: ResolvedRoutePackage;
  onInspect: (item: ResolvedRoutePackage) => void;
};

export function RoutePackageCard({ item, onInspect }: Props) {
  const { routePackage, coverPlace, places, estimatedMinutes } = item;
  const coverContent = (
    <>
      <LinearGradient
        colors={['rgba(2,15,30,.08)', 'rgba(2,15,30,.42)', 'rgba(2,15,30,.96)']}
        style={[StyleSheet.absoluteFill, styles.coverGradient]}
      />
      <View style={styles.badgeRow}>
        <View style={styles.difficultyBadge}>
          <Text style={styles.difficultyText}>{routePackage.difficulty}</Text>
        </View>
        <View style={styles.regionBadge}>
          <Ionicons color={COLORS.text} name="location-outline" size={13} />
          <Text numberOfLines={1} style={styles.regionBadgeText}>{routePackage.regionLabel}</Text>
        </View>
      </View>
      <View style={styles.coverTitleWrap}>
        <Text style={styles.title}>{routePackage.title}</Text>
      </View>
    </>
  );

  return (
    <View style={styles.card}>
      <View style={[styles.cover, !coverPlace && styles.coverFallback]}>
        {coverPlace ? (
          <PlaceImage
            accessibilityLabel={`${routePackage.title} kapak fotoğrafı`}
            focus={coverPlace.imageFocus}
            recyclingKey={`route-package-${routePackage.id}`}
            source={coverPlace.imageUrl}
            style={StyleSheet.absoluteFill}
            variant="card"
          />
        ) : null}
        {coverContent}
      </View>

      <View style={styles.content}>
        <Text style={styles.description}>{routePackage.shortDescription}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons color={COLORS.primary} name="location" size={16} />
            <Text style={styles.metaText}>{places.length} durak</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Ionicons color={COLORS.accent} name="time-outline" size={16} />
            <Text style={styles.metaText}>{formatRouteDuration(estimatedMinutes)}</Text>
          </View>
        </View>

        <Pressable
          accessibilityLabel={`${routePackage.title} rotasını incele`}
          disabled={places.length === 0}
          onPress={() => onInspect(item)}
          style={[styles.inspectButton, places.length === 0 && styles.inspectButtonDisabled]}
        >
          <Text style={styles.inspectButtonText}>
            {places.length === 0 ? 'Durak bulunamadı' : 'Rotayı İncele'}
          </Text>
          {places.length > 0 ? <Ionicons color="#05241F" name="arrow-forward" size={18} /> : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(139,181,214,.48)',
    backgroundColor: 'rgba(6,27,45,.96)',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.36,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 7 },
    elevation: 8,
  },
  cover: { height: 176, padding: 14, justifyContent: 'space-between' },
  coverFallback: { backgroundColor: '#12344E' },
  coverGradient: { zIndex: 1 },
  badgeRow: { zIndex: 2, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  difficultyBadge: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 99, backgroundColor: 'rgba(240,178,44,.92)' },
  difficultyText: { color: '#271B02', fontSize: 11, fontWeight: '900' },
  regionBadge: { maxWidth: '70%', minHeight: 28, paddingHorizontal: 9, borderRadius: 99, backgroundColor: 'rgba(4,24,41,.84)', flexDirection: 'row', alignItems: 'center', gap: 4 },
  regionBadgeText: { flexShrink: 1, color: COLORS.text, fontSize: 10, fontWeight: '800' },
  coverTitleWrap: { zIndex: 2, paddingRight: 8 },
  title: { color: COLORS.text, fontSize: 25, lineHeight: 30, fontWeight: '900', letterSpacing: -0.6 },
  content: { padding: 15 },
  description: { color: COLORS.muted, fontSize: 13, lineHeight: 19 },
  metaRow: { minHeight: 38, marginTop: 11, flexDirection: 'row', alignItems: 'center', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaDivider: { width: 1, height: 18, backgroundColor: 'rgba(145,172,195,.3)' },
  metaText: { color: COLORS.text, fontSize: 12, fontWeight: '800' },
  inspectButton: { height: 48, marginTop: 12, borderRadius: 17, backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  inspectButtonDisabled: { backgroundColor: '#5D6F74' },
  inspectButtonText: { color: '#05241F', fontSize: 14, fontWeight: '900' },
});
