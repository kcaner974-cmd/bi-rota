import React, { useMemo, useState } from 'react';
import { Image as ExpoImage } from 'expo-image';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { COLORS } from '../theme';
import type { PlaceImageFocus, PlaceImageSource } from '../types';
import { placeImageSource } from '../utils/placeImageSource';

export type PlaceImageVariant =
  | 'card'
  | 'thumbnail'
  | 'search'
  | 'nearby'
  | 'plan'
  | 'detail'
  | 'fullscreen';

type ExpoSource = NonNullable<React.ComponentProps<typeof ExpoImage>['source']>;

type Props = {
  accessibilityLabel: string;
  focus?: PlaceImageFocus;
  recyclingKey?: string;
  source: PlaceImageSource;
  style?: StyleProp<ViewStyle>;
  variant: PlaceImageVariant;
};

const CONTAIN_VARIANTS = new Set<PlaceImageVariant>(['detail', 'fullscreen']);

function toExpoSource(source: PlaceImageSource): ExpoSource {
  return placeImageSource(source) as ExpoSource;
}

export function PlaceImage({
  accessibilityLabel,
  focus = 'center',
  recyclingKey,
  source,
  style,
  variant,
}: Props) {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const normalizedSource = useMemo(() => toExpoSource(source), [source]);
  const contain = CONTAIN_VARIANTS.has(variant);

  return (
    <View style={[styles.container, style]}>
      {contain ? (
        <ExpoImage
          accessible={false}
          blurRadius={24}
          cachePolicy="memory-disk"
          contentFit="cover"
          contentPosition={focus}
          recyclingKey={recyclingKey ? `${recyclingKey}-backdrop` : undefined}
          source={normalizedSource}
          style={styles.backdrop}
          transition={120}
        />
      ) : null}

      <ExpoImage
        accessibilityLabel={accessibilityLabel}
        cachePolicy="memory-disk"
        contentFit={contain ? 'contain' : 'cover'}
        contentPosition={contain ? 'center' : focus}
        onError={() => {
          setFailed(true);
          setLoading(false);
        }}
        onLoadEnd={() => setLoading(false)}
        onLoadStart={() => {
          setFailed(false);
          setLoading(true);
        }}
        placeholderContentFit={contain ? 'contain' : 'cover'}
        priority={variant === 'card' || variant === 'detail' || variant === 'fullscreen' ? 'high' : 'normal'}
        recyclingKey={recyclingKey}
        source={normalizedSource}
        style={styles.image}
        transition={180}
      />

      {contain ? <View pointerEvents="none" style={styles.containShade} /> : null}

      {loading && !failed ? (
        <View pointerEvents="none" style={styles.statusLayer}>
          <ActivityIndicator color={COLORS.primary} size="small" />
        </View>
      ) : null}

      {failed ? (
        <View pointerEvents="none" style={styles.statusLayer}>
          <Text style={styles.failedIcon}>▧</Text>
          <Text style={styles.failedText}>Görsel yüklenemedi</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', backgroundColor: '#0B2235' },
  image: { ...StyleSheet.absoluteFill, zIndex: 2 },
  backdrop: { ...StyleSheet.absoluteFill, opacity: 0.5, transform: [{ scale: 1.08 }] },
  containShade: { ...StyleSheet.absoluteFill, zIndex: 3, backgroundColor: 'rgba(2,15,28,.08)' },
  statusLayer: { ...StyleSheet.absoluteFill, zIndex: 4, alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: 'rgba(5,24,39,.72)' },
  failedIcon: { color: COLORS.muted, fontSize: 29 },
  failedText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
});
