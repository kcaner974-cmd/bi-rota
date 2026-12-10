import React, { useCallback, useMemo, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { COLORS } from '../theme';
import type { Place } from '../types';
import { PlaceImage } from './PlaceImage';

export type SwipeDirection = 'left' | 'right';

type Props = {
  place: Place;
  nextPlace?: Place;
  onSwipe: (direction: SwipeDirection) => void;
  onInfo: () => void;
};

type ActionProps = {
  accessibilityLabel: string;
  colors: [string, string];
  compact: boolean;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  onPress: () => void;
  size?: 'large' | 'small';
};

function ActionButton({ accessibilityLabel, colors, compact, icon, iconColor, onPress, size = 'large' }: ActionProps) {
  const small = size === 'small';
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[
        styles.actionShadow,
        { shadowColor: colors[0] },
        small && styles.actionShadowSmall,
        compact && !small && styles.actionShadowCompact,
      ]}
    >
      <LinearGradient colors={colors} style={[styles.actionButton, small && styles.actionButtonSmall, compact && !small && styles.actionButtonCompact]}>
        <Ionicons color={iconColor} name={icon} size={small ? 23 : compact ? 26 : 30} />
      </LinearGradient>
    </Pressable>
  );
}

function iconForTag(tag: string): React.ComponentProps<typeof Ionicons>['name'] {
  if (tag.includes('Tarih') || tag.includes('Müze')) return 'business-outline';
  if (tag.includes('Manzara') || tag.includes('Doğal')) return 'image-outline';
  if (tag.includes('Fotoğraf')) return 'camera-outline';
  if (tag.includes('Kafe')) return 'cafe-outline';
  return 'sparkles-outline';
}

export function PlaceCard({ place, nextPlace, onSwipe, onInfo }: Props) {
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const position = useRef(new Animated.ValueXY()).current;
  const swipeInProgress = useRef(false);
  const swipeLimit = screenWidth * 0.24;
  const compact = screenHeight < 760 || screenWidth < 380;
  const horizontalPadding = compact ? 24 : 32;
  const cardWidth = Math.min(screenWidth - horizontalPadding, 528);
  const imageHeight = Math.max(
    compact ? 184 : 210,
    Math.min(compact ? 225 : 272, cardWidth * 0.67, screenHeight * 0.31),
  );

  const rotate = position.x.interpolate({
    inputRange: [-screenWidth, 0, screenWidth],
    outputRange: ['-11deg', '0deg', '11deg'],
  });
  const likeOpacity = position.x.interpolate({
    inputRange: [0, swipeLimit],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const passOpacity = position.x.interpolate({
    inputRange: [-swipeLimit, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const completeSwipe = useCallback((direction: SwipeDirection) => {
    if (swipeInProgress.current) return;
    swipeInProgress.current = true;
    const destination = direction === 'right' ? screenWidth * 1.3 : -screenWidth * 1.3;
    Animated.timing(position, {
      toValue: { x: destination, y: 20 },
      duration: 240,
      useNativeDriver: true,
    }).start(({ finished }) => {
      position.setValue({ x: 0, y: 0 });
      swipeInProgress.current = false;
      if (finished) onSwipe(direction);
    });
  }, [onSwipe, position, screenWidth]);

  const resetPosition = useCallback(() => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: true,
      friction: 7,
      tension: 45,
    }).start();
  }, [position]);

  const panResponder = useMemo(
    () => PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        !swipeInProgress.current && Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: (_, gesture) => position.setValue({ x: gesture.dx, y: gesture.dy * 0.14 }),
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > swipeLimit) completeSwipe('right');
        else if (gesture.dx < -swipeLimit) completeSwipe('left');
        else resetPosition();
      },
      onPanResponderTerminate: resetPosition,
    }),
    [completeSwipe, position, resetPosition, swipeLimit],
  );

  const animatedStyle = { transform: [...position.getTranslateTransform(), { rotate }] };
  const tags = [place.category, ...place.tags].slice(0, 3);

  return (
    <View style={[styles.stage, compact && styles.stageCompact]}>
      <Animated.View style={[styles.card, animatedStyle]} {...panResponder.panHandlers}>
        <Pressable accessibilityLabel="Mekân detayını aç" onPress={onInfo}>
          <PlaceImage
            accessibilityLabel={`${place.name} fotoğrafı`}
            focus={place.imageFocus}
            recyclingKey={`discover-${place.id}`}
            source={place.imageUrl}
            style={[styles.image, { height: imageHeight }]}
            variant="card"
          />
        </Pressable>

        <View style={styles.locationPill}>
          <Ionicons color={COLORS.primary} name="location" size={15} />
          <Text style={styles.locationText}>İstanbul</Text>
        </View>

        <Animated.View style={[styles.voteLabel, styles.likeLabel, { opacity: likeOpacity }]}>
          <Text style={styles.likeText}>ROTAMA EKLE</Text>
        </Animated.View>
        <Animated.View style={[styles.voteLabel, styles.passLabel, { opacity: passOpacity }]}>
          <Text style={styles.passText}>GEÇ</Text>
        </Animated.View>

        <LinearGradient
          colors={['rgba(16,38,59,.99)', 'rgba(5,24,41,.99)']}
          style={[styles.content, compact && styles.contentCompact]}
        >
          <View style={styles.titleRow}>
            <View style={styles.titleArea}>
              <Text numberOfLines={1} style={[styles.name, compact && styles.nameCompact]}>{place.name}</Text>
              <Text style={styles.district}>{place.district} <Text style={styles.separator}>•</Text> {place.region} Yakası</Text>
            </View>
            <View style={styles.ratingBox}>
              <Ionicons color={COLORS.accent} name="star" size={18} />
              <Text style={styles.rating}>{place.rating.toFixed(1)}</Text>
            </View>
          </View>

          <View style={[styles.tags, compact && styles.tagsCompact]}>
            {tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Ionicons color={COLORS.primary} name={iconForTag(tag)} size={14} />
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons color={COLORS.muted} name="time-outline" size={17} />
              <Text style={styles.meta}>{place.durationMinutes} dk</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Ionicons color={COLORS.muted} name="pricetag-outline" size={16} />
              <Text style={styles.meta}>{place.priceLabel}</Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      <View style={[styles.actions, compact && styles.actionsCompact]}>
        <ActionButton accessibilityLabel="Bu mekânı geç" colors={['#A94C59', '#5F2737']} compact={compact} icon="close" iconColor="#FFFFFF" onPress={() => completeSwipe('left')} />
        <ActionButton accessibilityLabel="Mekân bilgilerini aç" colors={['#2A4764', '#132A42']} compact={compact} icon="information" iconColor="#DCE8F5" onPress={onInfo} size="small" />
        <ActionButton accessibilityLabel="Bu mekânı rotama ekle" colors={['#42C7A8', '#176B5C']} compact={compact} icon="heart" iconColor="#FFFFFF" onPress={() => completeSwipe('right')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { width: '100%', maxWidth: 560, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 },
  stageCompact: { paddingHorizontal: 12, paddingTop: 0, paddingBottom: 6 },
  card: { width: '100%', backgroundColor: '#0A2339', borderWidth: 1, borderColor: 'rgba(166,198,223,.48)', borderRadius: 26, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.36, shadowRadius: 12, shadowOffset: { width: 0, height: 7 }, elevation: 8 },
  image: { width: '100%', backgroundColor: '#10283D' },
  locationPill: { position: 'absolute', right: 12, top: 12, height: 34, paddingHorizontal: 11, borderRadius: 17, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(4,24,41,.86)', borderWidth: 1, borderColor: 'rgba(131,165,192,.34)' },
  locationText: { color: COLORS.text, fontSize: 12, fontWeight: '900' },
  content: { paddingHorizontal: 15, paddingTop: 13, paddingBottom: 13, borderTopWidth: 1, borderTopColor: 'rgba(150,185,211,.24)' },
  contentCompact: { paddingHorizontal: 13, paddingTop: 11, paddingBottom: 11 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  titleArea: { flex: 1 },
  name: { color: COLORS.text, fontSize: 24, lineHeight: 28, fontWeight: '900', letterSpacing: -0.6 },
  nameCompact: { fontSize: 21, lineHeight: 25 },
  district: { color: COLORS.muted, fontSize: 13, marginTop: 3 },
  separator: { color: COLORS.primary },
  ratingBox: { flexDirection: 'row', gap: 4, alignItems: 'center', paddingTop: 2 },
  rating: { color: COLORS.accent, fontSize: 16, fontWeight: '900' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 11 },
  tagsCompact: { marginTop: 9 },
  tag: { minHeight: 31, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(31,119,107,.17)', borderWidth: 1, borderColor: 'rgba(72,226,197,.26)', paddingHorizontal: 8, borderRadius: 16 },
  tagText: { color: COLORS.primary, fontSize: 11, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 11 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaDivider: { width: 1, height: 18, backgroundColor: 'rgba(145,172,195,.3)' },
  meta: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  voteLabel: { position: 'absolute', top: 58, borderWidth: 3, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: 'rgba(2,15,30,.45)' },
  likeLabel: { left: 22, borderColor: COLORS.primary, transform: [{ rotate: '-8deg' }] },
  passLabel: { right: 22, borderColor: COLORS.coral, transform: [{ rotate: '8deg' }] },
  likeText: { color: COLORS.primary, fontSize: 16, fontWeight: '900' },
  passText: { color: COLORS.coral, fontSize: 19, fontWeight: '900' },
  actions: { width: '78%', maxWidth: 300, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 13 },
  actionsCompact: { width: '76%', marginTop: 9 },
  actionShadow: { width: 58, height: 58, borderRadius: 29, shadowOpacity: 0.34, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 7 },
  actionShadowCompact: { width: 52, height: 52, borderRadius: 26 },
  actionShadowSmall: { width: 50, height: 50, borderRadius: 25 },
  actionButton: { flex: 1, borderRadius: 29, borderWidth: 1, borderColor: 'rgba(220,240,250,.44)', alignItems: 'center', justifyContent: 'center' },
  actionButtonCompact: { borderRadius: 26 },
  actionButtonSmall: { borderRadius: 25 },
});
