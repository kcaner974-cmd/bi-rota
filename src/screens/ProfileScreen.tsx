import React, { useState } from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ImageBackground, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GlassPanel } from '../components/GlassPanel';
import { COLORS } from '../theme';

type Props = { selectedCategories: string[]; dayCount: number; onReset: () => void };

function CategoryIcon({ category }: { category: string }) {
  if (category.includes('Tarih')) return <MaterialCommunityIcons color={COLORS.primary} name="bank-outline" size={20} />;
  if (category.includes('Doğal')) return <Ionicons color={COLORS.primary} name="image-outline" size={20} />;
  if (category.includes('Kafe')) return <Ionicons color={COLORS.primary} name="cafe-outline" size={20} />;
  if (category.includes('Müze')) return <MaterialCommunityIcons color={COLORS.primary} name="bank-outline" size={20} />;
  return <Ionicons color={COLORS.primary} name="sparkles-outline" size={20} />;
}

export function ProfileScreen({ selectedCategories, dayCount, onReset }: Props) {
  const [resetConfirmationVisible, setResetConfirmationVisible] = useState(false);

  return (
    <ImageBackground
      source={require('../../assets/istanbul-night-background.png')}
      style={styles.background}
      imageStyle={styles.backgroundImage}
    >
      <LinearGradient
        colors={['rgba(1,13,27,.36)', 'rgba(1,12,24,.62)', 'rgba(1,10,21,.72)']}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profil ve Tercihler</Text>
        <Text style={styles.subtitle}>Tercihler cihaz açık olduğu sürece korunur.</Text>

        <GlassPanel glow="cyan" style={styles.card} contentStyle={styles.durationCard}>
          <View style={styles.cardHeading}>
            <MaterialCommunityIcons color={COLORS.primary} name="calendar-clock-outline" size={31} />
            <Text style={styles.cardTitle}>GEZİ SÜRESİ</Text>
          </View>
          <Text style={styles.durationValue}>{dayCount} gün</Text>
          <Ionicons color="rgba(81,149,166,.14)" name="business-outline" size={100} style={styles.cardDecoration} />
        </GlassPanel>

        <GlassPanel glow="cyan" style={styles.card} contentStyle={styles.interestCard}>
          <View style={styles.cardHeading}>
            <Ionicons color={COLORS.primary} name="heart-outline" size={32} />
            <Text style={styles.cardTitle}>İLGİ ALANLARI</Text>
          </View>
          <View style={styles.tags}>
            {selectedCategories.map((category) => (
              <View key={category} style={styles.tag}>
                <CategoryIcon category={category} />
                <Text style={styles.tagText}>{category}</Text>
              </View>
            ))}
          </View>
        </GlassPanel>

        <GlassPanel glow="cyan" style={styles.card} contentStyle={styles.aboutCard}>
          <View style={styles.cardHeading}>
            <MaterialCommunityIcons color={COLORS.primary} name="map-marker-path" size={33} />
            <Text style={styles.cardTitle}>Bİ’ ROTA</Text>
          </View>
          <Text style={styles.about}>
            Beğendiğin İstanbul mekânlarını kaydırarak seç, ardından seçtiklerinden kişisel bir gezi planı oluştur.
          </Text>
          <MaterialCommunityIcons color="rgba(72,226,197,.13)" name="map-marker-radius-outline" size={92} style={styles.aboutDecoration} />
        </GlassPanel>

        <Pressable onPress={() => setResetConfirmationVisible(true)} style={styles.resetShadow}>
          <LinearGradient colors={['rgba(100,35,47,.3)', 'rgba(17,23,38,.92)']} style={styles.resetButton}>
            <Ionicons color={COLORS.coral} name="refresh" size={31} />
            <Text style={styles.resetText}>Tercihleri ve Listeyi Sıfırla</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>

      <Modal animationType="fade" onRequestClose={() => setResetConfirmationVisible(false)} transparent visible={resetConfirmationVisible}>
        <View style={styles.modalOverlay}>
          <Pressable accessibilityLabel="Sıfırlama onayını kapat" onPress={() => setResetConfirmationVisible(false)} style={styles.modalBackdrop} />
          <GlassPanel glow="coral" style={styles.modalCard} contentStyle={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Ionicons color={COLORS.coral} name="refresh" size={30} />
            </View>
            <Text style={styles.modalTitle}>Tüm veriler sıfırlansın mı?</Text>
            <Text style={styles.modalText}>Tercihlerin, gezi listen ve tamamlanan durakların silinecek.</Text>
            <View style={styles.modalActions}>
              <Pressable onPress={() => setResetConfirmationVisible(false)} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Vazgeç</Text>
              </Pressable>
              <Pressable onPress={onReset} style={styles.confirmButton}>
                <Text style={styles.confirmText}>Sıfırla</Text>
              </Pressable>
            </View>
          </GlassPanel>
        </View>
      </Modal>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: COLORS.background },
  backgroundImage: { opacity: 0.72, resizeMode: 'cover' },
  container: { paddingHorizontal: 18, paddingTop: 25, paddingBottom: 22 },
  title: { color: COLORS.text, fontSize: 35, lineHeight: 42, fontWeight: '900', letterSpacing: -1.2 },
  subtitle: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginTop: 7, marginBottom: 23 },
  card: { marginBottom: 14 },
  durationCard: { minHeight: 139, paddingHorizontal: 21, paddingVertical: 20 },
  interestCard: { minHeight: 147, padding: 21 },
  aboutCard: { minHeight: 157, padding: 21 },
  cardHeading: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardTitle: { color: COLORS.primary, fontSize: 15, fontWeight: '900', letterSpacing: 2.1 },
  durationValue: { color: COLORS.text, fontSize: 39, lineHeight: 47, fontWeight: '900', marginLeft: 46, marginTop: 10 },
  cardDecoration: { position: 'absolute', right: 19, bottom: -17 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 19 },
  tag: { height: 42, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(72,226,197,.62)', backgroundColor: 'rgba(47,160,140,.15)', paddingHorizontal: 13, borderRadius: 21 },
  tagText: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  about: { color: COLORS.text, fontSize: 15, lineHeight: 23, marginTop: 18, paddingRight: 6 },
  aboutDecoration: { position: 'absolute', right: 8, bottom: -8 },
  resetShadow: { borderRadius: 25, shadowColor: COLORS.coral, shadowOpacity: 0.42, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }, elevation: 10, marginTop: 1 },
  resetButton: { height: 68, borderRadius: 25, borderWidth: 1.4, borderColor: '#FF9B9B', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 15 },
  resetText: { color: COLORS.coral, fontSize: 17, fontWeight: '900' },
  modalOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,7,15,.8)' },
  modalCard: { width: '100%', maxWidth: 430 },
  modalContent: { alignItems: 'center', padding: 23 },
  modalIcon: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: COLORS.coral, backgroundColor: 'rgba(255,124,124,.12)', alignItems: 'center', justifyContent: 'center' },
  modalTitle: { color: COLORS.text, fontSize: 21, fontWeight: '900', textAlign: 'center', marginTop: 15 },
  modalText: { color: COLORS.muted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 9 },
  modalActions: { width: '100%', flexDirection: 'row', gap: 10, marginTop: 22 },
  cancelButton: { flex: 1, height: 50, borderRadius: 15, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: COLORS.text, fontWeight: '900' },
  confirmButton: { flex: 1, height: 50, borderRadius: 15, backgroundColor: COLORS.coral, alignItems: 'center', justifyContent: 'center' },
  confirmText: { color: '#2B0808', fontWeight: '900' },
});
