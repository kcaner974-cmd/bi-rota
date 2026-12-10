import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { Place, PlaceImageSource } from '../types';
import { COLORS } from '../theme';
import { PlaceImage } from './PlaceImage';

type Props = {
  place: Place | null;
  saved: boolean;
  onClose: () => void;
  onSave: (place: Place) => void;
};

export function PlaceDetailModal({ place, saved, onClose, onSave }: Props) {
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [galleryStartIndex, setGalleryStartIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const galleryImages = useMemo<PlaceImageSource[]>(() => {
    if (!place) return [];
    if (place.gallery?.length) return place.gallery;
    if (place.imageUrls.length) return place.imageUrls.map((uri) => ({ uri }));
    return [place.imageUrl];
  }, [place]);

  useEffect(() => {
    setActiveIndex(0);
    setGalleryStartIndex(0);
    setGalleryOpen(false);
  }, [place?.id]);

  const openGallery = (index: number) => {
    setGalleryStartIndex(index);
    setGalleryOpen(true);
  };

  return (
    <Modal animationType="slide" transparent={false} visible={Boolean(place)} onRequestClose={onClose}>
      {place ? (
        <View style={styles.container}>
          <ScrollView contentContainerStyle={styles.scroll}>
            <View style={styles.hero}>
              <FlatList
                data={galleryImages}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(_, index) => `${place.id}-detail-${index}`}
                onMomentumScrollEnd={(event) => setActiveIndex(indexFromEvent(event, width))}
                renderItem={({ item, index }) => (
                  <Pressable onPress={() => openGallery(index)}>
                    <PlaceImage
                      accessibilityLabel={`${place.name} fotoğrafı ${index + 1}`}
                      focus={place.imageFocus}
                      recyclingKey={`${place.id}-detail-${index}`}
                      source={item}
                      style={[styles.image, { width }]}
                      variant="detail"
                    />
                  </Pressable>
                )}
              />

              <View style={styles.photoHint} pointerEvents="none">
                <Text style={styles.photoHintText}>Fotoğraflar · {galleryImages.length}</Text>
              </View>

              <Pressable accessibilityLabel="Detayı kapat" onPress={onClose} style={styles.close}>
                <Text style={styles.closeText}>‹</Text>
              </Pressable>

              <Pagination count={galleryImages.length} activeIndex={activeIndex} />
            </View>

            <View style={styles.content}>
              <View style={styles.titleRow}>
                <View style={styles.titleArea}>
                  <Text style={styles.name}>{place.name}</Text>
                  <Text style={styles.district}>{place.district}, İstanbul</Text>
                </View>
                <Text style={styles.rating}>★ {place.rating.toFixed(1)}</Text>
              </View>

              <View style={styles.tags}>
                {[place.category, ...place.tags].map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.infoGrid}>
                <View style={styles.infoBox}>
                  <Text style={styles.infoLabel}>Ziyaret</Text>
                  <Text style={styles.infoValue}>{place.durationMinutes} dk</Text>
                </View>
                <View style={styles.infoBox}>
                  <Text style={styles.infoLabel}>Ücret</Text>
                  <Text style={styles.infoValue}>{place.priceLabel}</Text>
                </View>
                <View style={styles.infoBox}>
                  <Text style={styles.infoLabel}>Saatler</Text>
                  <Text style={styles.infoValue}>{place.openingHours}</Text>
                </View>
              </View>

              {place.entranceFee ? (
                <View style={styles.priceCard}>
                  <Text style={styles.priceTitle}>Müze fiyat bilgisi</Text>
                  <Text style={styles.priceLine}>Tam bilet: {place.entranceFee}</Text>
                  <Text style={styles.priceLine}>Öğrenci: {place.studentFee || 'Belirtilmemiş'}</Text>
                  <Text style={styles.priceLine}>MüzeKart: {place.museumCardAccepted ? 'Geçerli' : 'Geçerli değil / kontrol et'}</Text>
                  <Text style={styles.priceWarning}>Fiyat durumu: {place.priceUpdatedAt}. Ziyaretten önce resmî kaynaktan doğrula.</Text>
                </View>
              ) : null}

              <Text style={styles.sectionTitle}>Mekân hakkında</Text>
              <Text style={styles.description}>{place.description}</Text>
              <Text style={styles.credit}>Fotoğraf kaynağı: {place.imageCredit || 'Harici kaynak'}</Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onClose} style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>Kapat</Text>
            </Pressable>
            <Pressable disabled={saved} onPress={() => onSave(place)} style={[styles.primaryButton, saved && styles.disabledButton]}>
              <Text style={styles.primaryText}>{saved ? 'Listende' : 'Rotama Ekle'}</Text>
            </Pressable>
          </View>

          <FullScreenGallery
            images={galleryImages}
            initialIndex={galleryStartIndex}
            onClose={() => setGalleryOpen(false)}
            placeId={place.id}
            visible={galleryOpen}
            imageFocus={place.imageFocus}
            placeName={place.name}
          />
        </View>
      ) : null}
    </Modal>
  );
}

type FullScreenGalleryProps = {
  images: PlaceImageSource[];
  initialIndex: number;
  onClose: () => void;
  placeId: string;
  visible: boolean;
  imageFocus?: Place['imageFocus'];
  placeName: string;
};

function FullScreenGallery({ images, initialIndex, onClose, placeId, visible, imageFocus, placeName }: FullScreenGalleryProps) {
  const { height, width } = useWindowDimensions();
  const cardWidth = Math.max(width - 32, 1);
  const galleryHeight = Math.min(height * 0.6, 560);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  useEffect(() => {
    if (visible) setActiveIndex(initialIndex);
  }, [initialIndex, visible]);

  return (
    <Modal animationType="fade" visible={visible} onRequestClose={onClose}>
      <SafeAreaView style={styles.gallerySafeArea}>
        <View style={styles.galleryHeader}>
          <Pressable accessibilityLabel="Galeriyi kapat" onPress={onClose} style={styles.galleryClose}>
            <Text style={styles.galleryCloseText}>×</Text>
          </Pressable>
        </View>

        <View style={styles.galleryBody}>
          <FlatList
            key={`${placeId}-${initialIndex}-${visible ? 'open' : 'closed'}`}
            data={images}
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            disableIntervalMomentum
            snapToAlignment="start"
            snapToInterval={cardWidth}
            initialScrollIndex={initialIndex}
            getItemLayout={(_, index) => ({ length: cardWidth, offset: cardWidth * index, index })}
            keyExtractor={(_, index) => `${placeId}-gallery-${index}`}
            onMomentumScrollEnd={(event) => setActiveIndex(indexFromEvent(event, cardWidth))}
            style={[styles.galleryList, { width: cardWidth, height: galleryHeight }]}
            renderItem={({ item, index }) => (
              <PlaceImage
                accessibilityLabel={`${placeName} tam ekran fotoğrafı ${index + 1}`}
                focus={imageFocus}
                recyclingKey={`${placeId}-fullscreen-${index}`}
                source={item}
                style={[styles.galleryCard, { width: cardWidth, height: galleryHeight }]}
                variant="fullscreen"
              />
            )}
          />

          <View style={styles.galleryPagination}>
            <Pagination count={images.length} activeIndex={activeIndex} />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function indexFromEvent(event: NativeSyntheticEvent<NativeScrollEvent>, itemWidth: number) {
  return Math.round(event.nativeEvent.contentOffset.x / Math.max(itemWidth, 1));
}

function Pagination({ count, activeIndex }: { count: number; activeIndex: number }) {
  return (
    <View style={styles.pagination}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={[styles.dot, index === activeIndex && styles.activeDot]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 105 },
  hero: { backgroundColor: '#071522' },
  image: { height: 360, backgroundColor: '#DDE2DD' },
  close: { position: 'absolute', top: 44, left: 18, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,.92)', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 38, lineHeight: 38 },
  photoHint: { position: 'absolute', right: 14, bottom: 40, backgroundColor: 'rgba(0,0,0,.65)', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 },
  photoHintText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  pagination: { height: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: 'rgba(4,17,29,.92)' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#A8B4C1' },
  activeDot: { width: 19, backgroundColor: COLORS.primary },
  content: { padding: 20 },
  titleRow: { flexDirection: 'row', gap: 13 },
  titleArea: { flex: 1 },
  name: { color: COLORS.text, fontSize: 28, fontWeight: '900' },
  district: { color: COLORS.muted, fontSize: 14, marginTop: 4 },
  rating: { color: COLORS.accent, fontSize: 17, fontWeight: '900', marginTop: 5 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 15 },
  tag: { backgroundColor: COLORS.successSoft, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 },
  tagText: { color: COLORS.primaryDark, fontSize: 12, fontWeight: '800' },
  infoGrid: { flexDirection: 'row', gap: 8, marginTop: 20 },
  infoBox: { flex: 1, minHeight: 82, backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  infoLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '700' },
  infoValue: { color: COLORS.text, fontSize: 13, fontWeight: '900', marginTop: 6, textAlign: 'center' },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '900', marginTop: 20 },
  description: { color: COLORS.text, fontSize: 15, lineHeight: 23, marginTop: 9 },
  priceCard: { backgroundColor: 'rgba(242,184,75,.12)', borderRadius: 16, padding: 15, marginTop: 18, borderWidth: 1, borderColor: 'rgba(242,184,75,.55)' },
  priceTitle: { color: COLORS.accent, fontSize: 18, fontWeight: '900' },
  priceLine: { color: COLORS.text, fontSize: 14, fontWeight: '700', marginTop: 7 },
  priceWarning: { color: COLORS.muted, fontSize: 11, lineHeight: 17, marginTop: 10 },
  credit: { color: COLORS.muted, fontSize: 11, marginTop: 20 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 10, backgroundColor: COLORS.surfaceStrong, borderTopWidth: 1, borderTopColor: COLORS.border, padding: 16, paddingBottom: 25 },
  secondaryButton: { flex: 1, height: 52, borderRadius: 14, borderWidth: 1, borderColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: COLORS.primary, fontWeight: '900' },
  primaryButton: { flex: 1.4, height: 52, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#05241F', fontWeight: '900' },
  disabledButton: { opacity: .55 },
  gallerySafeArea: { flex: 1, backgroundColor: '#03111E' },
  galleryHeader: { height: 58, paddingHorizontal: 16, alignItems: 'flex-end', justifyContent: 'center' },
  galleryClose: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(20,45,65,.92)', borderWidth: 1, borderColor: 'rgba(184,207,225,.42)', alignItems: 'center', justifyContent: 'center' },
  galleryCloseText: { color: '#FFFFFF', fontSize: 31, lineHeight: 33 },
  galleryBody: { flex: 1, justifyContent: 'center', paddingBottom: 58 },
  galleryList: { flexGrow: 0, alignSelf: 'center' },
  galleryCard: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#061522' },
  galleryPagination: { marginTop: 12, alignItems: 'center' },
});
