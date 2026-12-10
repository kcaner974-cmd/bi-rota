import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GlassPanel } from '../components/GlassPanel';
import { COLORS } from '../theme';
import { PlaceCategory } from '../types';

type Props = { onComplete: (dayCount: number, categories: PlaceCategory[]) => void };

const DEFAULT_CATEGORIES: PlaceCategory[] = ['Tarihî Yer', 'Doğal Güzellik', 'Kafe'];
const CATEGORIES: Array<{ key: PlaceCategory; icon: React.ComponentProps<typeof Ionicons>['name'] }> = [
  { key: 'Tarihî Yer', icon: 'business-outline' },
  { key: 'Müze', icon: 'library-outline' },
  { key: 'Doğal Güzellik', icon: 'image-outline' },
  { key: 'Kafe', icon: 'cafe-outline' },
  { key: 'Manzara', icon: 'sparkles-outline' },
];

export function OnboardingScreen({ onComplete }: Props) {
  const { height } = useWindowDimensions();
  const compact = height < 720;
  const [configuring, setConfiguring] = useState(false);
  const [dayCount, setDayCount] = useState(2);
  const [selectedCategories, setSelectedCategories] = useState<PlaceCategory[]>(DEFAULT_CATEGORIES);
  const toggleCategory = (category: PlaceCategory) => {
    setSelectedCategories((current) => current.includes(category)
      ? current.filter((item) => item !== category)
      : [...current, category]);
  };

  if (configuring) {
    return (
      <ImageBackground source={require('../../assets/kiz-kulesi-night-background.png')} style={styles.background} imageStyle={styles.backgroundImage}>
        <LinearGradient colors={['rgba(0,11,24,.32)', 'rgba(1,11,23,.82)']} style={StyleSheet.absoluteFill} />
        <ScrollView contentContainerStyle={styles.preferencesContainer} showsVerticalScrollIndicator={false}>
          <Pressable accessibilityLabel="Giriş ekranına dön" onPress={() => setConfiguring(false)} style={styles.backButton}>
            <Ionicons color={COLORS.text} name="chevron-back" size={27} />
          </Pressable>
          <Text style={styles.preferencesTitle}>Rotanı kişiselleştir</Text>
          <Text style={styles.preferencesSubtitle}>Gezi süreni ve ilgini çeken yerleri seç.</Text>

          <GlassPanel glow="cyan" style={styles.preferencesPanel} contentStyle={styles.preferencesContent}>
            <Text style={styles.preferenceLabel}>KAÇ GÜN GEZECEKSİN?</Text>
            <View style={styles.preferenceDays}>
              {[1, 2, 3].map((day) => {
                const active = dayCount === day;
                return (
                  <Pressable key={day} onPress={() => setDayCount(day)} style={[styles.preferenceDay, active && styles.preferenceDayActive]}>
                    <Text style={[styles.preferenceDayText, active && styles.preferenceDayTextActive]}>{day} Gün</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.preferenceLabel, styles.categoryLabel]}>NELER İLGİNİ ÇEKİYOR?</Text>
            <View style={styles.preferenceCategories}>
              {CATEGORIES.map((item) => {
                const active = selectedCategories.includes(item.key);
                return (
                  <Pressable key={item.key} onPress={() => toggleCategory(item.key)} style={[styles.preferenceCategory, active && styles.preferenceCategoryActive]}>
                    <Ionicons color={active ? COLORS.primary : COLORS.muted} name={item.icon} size={22} />
                    <Text style={[styles.preferenceCategoryText, active && styles.preferenceCategoryTextActive]}>{item.key}</Text>
                  </Pressable>
                );
              })}
            </View>
          </GlassPanel>

          <Pressable
            disabled={selectedCategories.length === 0}
            onPress={() => onComplete(dayCount, selectedCategories)}
            style={[styles.continueShadow, selectedCategories.length === 0 && styles.disabled]}
          >
            <LinearGradient colors={['#43C3A3', '#24977B']} style={styles.continueButton}>
              <Text style={styles.continueText}>Rotamı Oluştur</Text>
              <Ionicons color="#FFFFFF" name="arrow-forward" size={23} />
            </LinearGradient>
          </Pressable>
        </ScrollView>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      resizeMode="cover"
      source={require('../../assets/kiz-kulesi-night-background.png')}
      style={styles.background}
      imageStyle={styles.backgroundImage}
    >
      <LinearGradient
        colors={['rgba(0,11,25,.08)', 'rgba(1,14,28,.18)', 'rgba(1,12,24,.7)']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.container, compact && styles.containerCompact]}>
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        <View style={[styles.hero, compact && styles.heroCompact]}>
          <Text style={[styles.brand, compact && styles.brandCompact]}>Bi’ Rota</Text>
          <View style={styles.ornament}>
            <View style={styles.ornamentLine} />
            <Ionicons color={COLORS.accent} name="sparkles" size={22} />
            <View style={styles.ornamentLine} />
          </View>
          <Text style={styles.slogan}>İstanbul’u keşfet,{`\n`}rotanı biz oluşturalım.</Text>
        </View>

        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={() => setConfiguring(true)} style={styles.buttonShadow}>
            <LinearGradient
              colors={['#43B997', '#269A7D']}
              end={{ x: 1, y: 0 }}
              start={{ x: 0, y: 0 }}
              style={styles.startButton}
            >
              <View style={styles.buttonIcon}>
                <Ionicons color="#FFFFFF" name="diamond-outline" size={24} />
              </View>
              <Text style={styles.startText}>Keşfetmeye Başla</Text>
              <View style={styles.buttonSpacer} />
            </LinearGradient>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => onComplete(2, DEFAULT_CATEGORIES)} style={styles.guestButton}>
            <Ionicons color={COLORS.accent} name="person-outline" size={17} />
            <Text style={styles.guestText}>Misafir olarak devam et</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: COLORS.background },
  backgroundImage: { width: '100%', height: '100%', opacity: 1 },
  container: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 20, paddingBottom: 20 },
  containerCompact: { paddingTop: 12, paddingBottom: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 9 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(223,233,242,.5)' },
  dotActive: { width: 10, backgroundColor: COLORS.accent },
  hero: { position: 'absolute', top: 88, left: 0, right: 0, alignItems: 'center' },
  heroCompact: { top: 58 },
  brand: { color: COLORS.accent, fontSize: 61, lineHeight: 68, fontWeight: '900', fontStyle: 'italic', letterSpacing: -3 },
  brandCompact: { fontSize: 50, lineHeight: 57 },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: 15, marginTop: 10 },
  ornamentLine: { width: 63, height: 1.5, backgroundColor: COLORS.accent },
  slogan: { color: '#FFFFFF', fontSize: 24, lineHeight: 34, textAlign: 'center', marginTop: 22, textShadowColor: '#00101D', textShadowRadius: 8 },
  actions: { gap: 8 },
  buttonShadow: { borderRadius: 27, shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  startButton: { height: 76, borderRadius: 27, borderWidth: 1.5, borderColor: 'rgba(232,255,249,.9)', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18 },
  buttonIcon: { width: 53, height: 53, borderRadius: 27, borderWidth: 1.5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  buttonSpacer: { width: 53 },
  startText: { flex: 1, color: '#FFFFFF', fontSize: 20, fontWeight: '900', textAlign: 'center' },
  guestButton: { height: 43, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  guestText: { color: COLORS.accent, fontSize: 15, fontWeight: '700' },
  preferencesContainer: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 18, paddingTop: 20, paddingBottom: 24 },
  backButton: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, backgroundColor: 'rgba(13,39,60,.88)', alignItems: 'center', justifyContent: 'center' },
  preferencesTitle: { color: COLORS.text, fontSize: 35, lineHeight: 42, fontWeight: '900', letterSpacing: -1.2, marginTop: 22 },
  preferencesSubtitle: { color: COLORS.muted, fontSize: 15, marginTop: 6 },
  preferencesPanel: { marginTop: 24 },
  preferencesContent: { padding: 19 },
  preferenceLabel: { color: COLORS.primary, fontSize: 13, fontWeight: '900', letterSpacing: 1.6 },
  preferenceDays: { flexDirection: 'row', gap: 9, marginTop: 14 },
  preferenceDay: { flex: 1, height: 56, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: 'rgba(10,34,54,.82)', alignItems: 'center', justifyContent: 'center' },
  preferenceDayActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(44,164,140,.55)', shadowColor: COLORS.primary, shadowOpacity: .55, shadowRadius: 9 },
  preferenceDayText: { color: COLORS.muted, fontWeight: '900' },
  preferenceDayTextActive: { color: COLORS.text },
  categoryLabel: { marginTop: 27 },
  preferenceCategories: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 14 },
  preferenceCategory: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(124,162,193,.42)', backgroundColor: 'rgba(9,31,50,.78)', paddingHorizontal: 13 },
  preferenceCategoryActive: { borderColor: 'rgba(72,226,197,.72)', backgroundColor: 'rgba(38,130,115,.28)' },
  preferenceCategoryText: { color: COLORS.muted, fontSize: 13, fontWeight: '800' },
  preferenceCategoryTextActive: { color: COLORS.primary },
  continueShadow: { marginTop: 18, borderRadius: 23, shadowColor: COLORS.primary, shadowOpacity: .4, shadowRadius: 13, shadowOffset: { width: 0, height: 7 }, elevation: 10 },
  continueButton: { height: 64, borderRadius: 23, borderWidth: 1.2, borderColor: 'rgba(230,255,248,.85)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  continueText: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  disabled: { opacity: .4 },
});
