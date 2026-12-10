import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PlaceImage } from './PlaceImage';
import { COLORS } from '../theme';
import { formatRouteDuration } from '../utils/routePlanning';
import type { ResolvedRoutePackage } from '../utils/routePlanning';

type Props = {
  item: ResolvedRoutePackage | null;
  onClose: () => void;
  onUse: (item: ResolvedRoutePackage) => void;
};

export function RoutePackageDetailModal({ item, onClose, onUse }: Props) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} visible={Boolean(item)}>
      {item ? (
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={[styles.hero, !item.coverPlace && styles.heroFallback]}>
              {item.coverPlace ? (
                <PlaceImage
                  accessibilityLabel={`${item.routePackage.title} detay kapak fotoğrafı`}
                  focus={item.coverPlace.imageFocus}
                  recyclingKey={`route-package-detail-${item.routePackage.id}`}
                  source={item.coverPlace.imageUrl}
                  style={StyleSheet.absoluteFill}
                  variant="detail"
                />
              ) : null}
              <LinearGradient
                colors={['rgba(2,15,30,.08)', 'rgba(2,15,30,.92)']}
                style={[StyleSheet.absoluteFill, styles.heroOverlay]}
              />
              <Text style={styles.heroTitle}>{item.routePackage.title}</Text>
            </View>

            <Pressable accessibilityLabel="Hazır rota detayını kapat" onPress={onClose} style={styles.closeButton}>
              <Ionicons color={COLORS.text} name="close" size={24} />
            </Pressable>

            <View style={styles.content}>
              <Text style={styles.description}>{item.routePackage.description}</Text>

              <View style={styles.statsGrid}>
                <InfoBox icon="time-outline" label="Toplam süre" value={formatRouteDuration(item.estimatedMinutes)} />
                <InfoBox icon="play-outline" label="Başlangıç" value={item.routePackage.recommendedStartTime} />
                <InfoBox icon="footsteps-outline" label="Zorluk" value={item.routePackage.difficulty} />
                <InfoBox icon="location-outline" label="Durak" value={`${item.places.length} mekân`} />
              </View>

              <View style={styles.regionBox}>
                <Ionicons color={COLORS.primary} name="map-outline" size={21} />
                <View style={styles.regionTextWrap}>
                  <Text style={styles.infoLabel}>Bölge</Text>
                  <Text style={styles.regionValue}>{item.routePackage.regionLabel}</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Ulaşım notu</Text>
              <Text style={styles.note}>{item.routePackage.transportNote}</Text>

              <View style={styles.tags}>
                {item.routePackage.tags.map((tag) => (
                  <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Rota sırası</Text>
              <View style={styles.stops}>
                {item.places.map((place, index) => (
                  <View key={place.id} style={styles.stop}>
                    <View style={styles.stopNumber}><Text style={styles.stopNumberText}>{index + 1}</Text></View>
                    <View style={styles.stopDetails}>
                      <Text style={styles.stopName}>{place.name}</Text>
                      <Text style={styles.stopMeta}>{place.district} · {place.durationMinutes} dk ziyaret</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onClose} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Vazgeç</Text>
            </Pressable>
            <Pressable
              accessibilityLabel={`${item.routePackage.title} hazır rotasını kullan`}
              disabled={item.places.length === 0}
              onPress={() => onUse(item)}
              style={[styles.primaryButton, item.places.length === 0 && styles.primaryButtonDisabled]}
            >
              <Text style={styles.primaryButtonText}>Bu Rotayı Kullan</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      ) : null}
    </Modal>
  );
}

type InfoBoxProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
};

function InfoBox({ icon, label, value }: InfoBoxProps) {
  return (
    <View style={styles.infoBox}>
      <Ionicons color={COLORS.accent} name={icon} size={19} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text numberOfLines={2} style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingBottom: 112 },
  hero: { height: 245, justifyContent: 'flex-end', padding: 20, backgroundColor: '#12344E' },
  heroFallback: { backgroundColor: '#12344E' },
  heroOverlay: { zIndex: 1 },
  heroTitle: { zIndex: 2, color: COLORS.text, fontSize: 32, lineHeight: 38, fontWeight: '900', letterSpacing: -0.9 },
  closeButton: { position: 'absolute', top: 14, right: 14, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(4,24,41,.9)', borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 18 },
  description: { color: COLORS.text, fontSize: 16, lineHeight: 24, fontWeight: '700' },
  statsGrid: { marginTop: 17, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  infoBox: { width: '48%', minHeight: 105, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, justifyContent: 'space-between' },
  infoLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '700' },
  infoValue: { color: COLORS.text, fontSize: 14, lineHeight: 18, fontWeight: '900' },
  regionBox: { marginTop: 11, minHeight: 70, padding: 13, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, flexDirection: 'row', alignItems: 'center', gap: 11 },
  regionTextWrap: { flex: 1, gap: 4 },
  regionValue: { color: COLORS.text, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '900', marginTop: 22 },
  note: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginTop: 7 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 13 },
  tag: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: 'rgba(72,226,197,.35)', backgroundColor: 'rgba(72,226,197,.1)' },
  tagText: { color: COLORS.primary, fontSize: 11, fontWeight: '800' },
  stops: { marginTop: 11, gap: 9 },
  stop: { minHeight: 66, padding: 10, borderRadius: 18, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center' },
  stopNumber: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  stopNumberText: { color: '#05241F', fontSize: 13, fontWeight: '900' },
  stopDetails: { flex: 1, minWidth: 0, marginLeft: 11 },
  stopName: { color: COLORS.text, fontSize: 15, fontWeight: '900' },
  stopMeta: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: 'rgba(2,15,30,.98)', borderTopWidth: 1, borderTopColor: COLORS.border, flexDirection: 'row', gap: 10 },
  secondaryButton: { width: 92, height: 54, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  secondaryButtonText: { color: COLORS.text, fontSize: 14, fontWeight: '800' },
  primaryButton: { flex: 1, height: 54, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  primaryButtonDisabled: { backgroundColor: '#5D6F74' },
  primaryButtonText: { color: '#05241F', fontSize: 15, fontWeight: '900' },
});
