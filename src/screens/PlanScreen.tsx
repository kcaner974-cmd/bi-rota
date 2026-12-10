import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { RouteMap } from '../components/RouteMap';
import { PlaceImage } from '../components/PlaceImage';
import { RoutePackageCard } from '../components/RoutePackageCard';
import { RoutePackageDetailModal } from '../components/RoutePackageDetailModal';
import { COLORS } from '../theme';
import type { Place, PlanSource, RoutePackage } from '../types';
import {
  buildPackagePlan,
  buildPlan,
  getEstimatedDayMinutes,
  resolveRoutePackages,
} from '../utils/routePlanning';
import type { ResolvedRoutePackage } from '../utils/routePlanning';

type Props = {
  allPlaces: readonly Place[];
  places: Place[];
  routePackages: readonly RoutePackage[];
  planSource: PlanSource;
  dayCount: number;
  completedIds: string[];
  onDayCountChange: (day: number) => void;
  onSelectCustom: () => void;
  onSelectPackage: (packageId: string) => void;
  onToggleCompleted: (id: string) => void;
};

export function PlanScreen({
  allPlaces,
  places,
  routePackages,
  planSource,
  dayCount,
  completedIds,
  onDayCountChange,
  onSelectCustom,
  onSelectPackage,
  onToggleCompleted,
}: Props) {
  const { height: screenHeight } = useWindowDimensions();
  const compact = screenHeight < 740;
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedDay, setSelectedDay] = useState(1);
  const [showPackageCatalog, setShowPackageCatalog] = useState(false);
  const [detailPackage, setDetailPackage] = useState<ResolvedRoutePackage | null>(null);

  const resolvedPackages = useMemo(
    () => resolveRoutePackages(routePackages, allPlaces),
    [allPlaces, routePackages],
  );
  const activePackage = useMemo(
    () => planSource.type === 'package'
      ? resolvedPackages.find((item) => item.routePackage.id === planSource.packageId) ?? null
      : null,
    [planSource, resolvedPackages],
  );
  const sourceKey = planSource.type === 'custom' ? 'custom' : `package:${planSource.packageId}`;
  const plan = useMemo(
    () => activePackage
      ? buildPackagePlan(activePackage.places, activePackage.routePackage.recommendedStartTime)
      : buildPlan(places, dayCount),
    [activePackage, dayCount, places],
  );
  const currentDay = plan.find((day) => day.day === selectedDay) ?? plan[0];
  const dayPlaces = currentDay?.stops.map((stop) => stop.place) ?? [];
  const completedCount = dayPlaces.filter((place) => completedIds.includes(place.id)).length;
  const estimatedMinutes = currentDay ? getEstimatedDayMinutes(currentDay.stops) : 0;
  const packageSectionActive = showPackageCatalog || planSource.type === 'package';

  useEffect(() => {
    if (planSource.type === 'package') {
      setSelectedDay(1);
      return;
    }
    setSelectedDay((current) => Math.min(current, dayCount));
  }, [dayCount, planSource.type, sourceKey]);

  const showCustomPlan = useCallback(() => {
    setShowPackageCatalog(false);
    setDetailPackage(null);
    onSelectCustom();
  }, [onSelectCustom]);

  const showPackages = useCallback(() => {
    if (planSource.type !== 'package') setShowPackageCatalog(true);
  }, [planSource.type]);

  const usePackage = useCallback((item: ResolvedRoutePackage) => {
    onSelectPackage(item.routePackage.id);
    setDetailPackage(null);
    setShowPackageCatalog(false);
    setSelectedDay(1);
  }, [onSelectPackage]);

  const headerTitle = showPackageCatalog
    ? 'Hazır 1 Günlük Rotalar'
    : activePackage?.routePackage.title ?? 'İstanbul Gezi Planım';
  const headerSubtitle = showPackageCatalog
    ? 'İstanbul için hazırlanmış rotalardan birini seç.'
    : activePackage
      ? `${activePackage.routePackage.recommendedStartTime} başlangıç · Tek günlük hazır rota`
      : 'Durakları haritada gör ve gezdikçe tamamla.';

  return (
    <ImageBackground
      imageStyle={styles.backgroundImage}
      source={require('../../assets/istanbul-night-background.png')}
      style={styles.background}
    >
      <LinearGradient colors={['rgba(1,13,27,.28)', 'rgba(1,12,24,.62)', 'rgba(1,10,21,.82)']} style={StyleSheet.absoluteFill} />
      <View style={styles.container}>
        <View style={[styles.header, compact && styles.headerCompact]}>
          <Text numberOfLines={2} style={[styles.title, compact && styles.titleCompact]}>{headerTitle}</Text>
          <Text numberOfLines={2} style={[styles.subtitle, compact && styles.subtitleCompact]}>{headerSubtitle}</Text>
        </View>

        <View accessibilityRole="tablist" style={[styles.sourceSelector, compact && styles.sourceSelectorCompact]}>
          <Pressable
            accessibilityLabel="Kendi kaydettiğim mekânlardan oluşan rotayı göster"
            accessibilityRole="tab"
            accessibilityState={{ selected: !packageSectionActive }}
            onPress={showCustomPlan}
            style={[styles.sourceButton, !packageSectionActive && styles.sourceButtonActive]}
          >
            <Ionicons color={!packageSectionActive ? COLORS.primary : COLORS.muted} name="heart-outline" size={18} />
            <Text style={[styles.sourceButtonText, !packageSectionActive && styles.sourceButtonTextActive]}>Kendi Rotam</Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Hazır bir günlük rotaları göster"
            accessibilityRole="tab"
            accessibilityState={{ selected: packageSectionActive }}
            onPress={showPackages}
            style={[styles.sourceButton, packageSectionActive && styles.sourceButtonActive]}
          >
            <Ionicons color={packageSectionActive ? COLORS.primary : COLORS.muted} name="compass-outline" size={18} />
            <Text style={[styles.sourceButtonText, packageSectionActive && styles.sourceButtonTextActive]}>Hazır Rotalar</Text>
          </Pressable>
        </View>

        {showPackageCatalog ? (
          <ScrollView contentContainerStyle={styles.packageList} showsVerticalScrollIndicator={false}>
            <Text style={styles.packageIntro}>Her rota sırasıyla hazırlanır; kaydettiğin mekânlar ve kendi planın değişmeden kalır.</Text>
            {resolvedPackages.map((item) => (
              <RoutePackageCard item={item} key={item.routePackage.id} onInspect={setDetailPackage} />
            ))}
          </ScrollView>
        ) : (
          <>
            {activePackage ? (
              <View style={[styles.activePackageBar, compact && styles.activePackageBarCompact]}>
                <View style={styles.activePackageHeading}>
                  <Text style={styles.activePackageLabel}>AKTİF HAZIR ROTA</Text>
                  <Text numberOfLines={1} style={styles.activePackageName}>{activePackage.routePackage.title}</Text>
                </View>
                <View style={styles.activePackageActions}>
                  <Pressable
                    accessibilityLabel="Başka bir hazır rota seç"
                    onPress={() => setShowPackageCatalog(true)}
                    style={styles.packageActionButton}
                  >
                    <Text style={styles.packageActionText}>Diğer Rotalar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Kendi rotama dön"
                    onPress={showCustomPlan}
                    style={[styles.packageActionButton, styles.customActionButton]}
                  >
                    <Text style={[styles.packageActionText, styles.customActionText]}>Kendi Rotama Dön</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {!activePackage && places.length === 0 ? (
              <View style={styles.empty}>
                <View style={styles.emptyIconBox}><Ionicons color={COLORS.primary} name="locate-outline" size={39} /></View>
                <Text style={styles.emptyTitle}>Plan oluşturmak için mekân seç</Text>
                <Text style={styles.emptyText}>Keşfet ekranından yer ekleyebilir veya hazır bir günlük rotayla hemen başlayabilirsin.</Text>
                <Pressable
                  accessibilityLabel="Hazır bir günlük rotaları keşfet"
                  onPress={() => setShowPackageCatalog(true)}
                  style={styles.explorePackagesButton}
                >
                  <Ionicons color="#05241F" name="compass" size={20} />
                  <Text style={styles.explorePackagesText}>Hazır Rotaları Keşfet</Text>
                </Pressable>
              </View>
            ) : dayPlaces.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Bu rota kullanılamıyor</Text>
                <Text style={styles.emptyText}>Geçerli bir durak bulunamadı. Başka bir hazır rota seçebilirsin.</Text>
                <Pressable onPress={() => setShowPackageCatalog(true)} style={styles.explorePackagesButton}>
                  <Text style={styles.explorePackagesText}>Diğer Rotaları Gör</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {!activePackage ? (
                  <View style={[styles.daySelector, compact && styles.daySelectorCompact]}>
                    {[1, 2, 3].map((day) => {
                      const active = dayCount === day;
                      return (
                        <Pressable key={day} onPress={() => onDayCountChange(day)} style={[styles.dayButtonShadow, compact && styles.dayButtonShadowCompact, active && styles.dayButtonShadowActive]}>
                          <LinearGradient
                            colors={active ? ['rgba(45,188,157,.92)', 'rgba(21,103,91,.9)'] : ['rgba(17,45,69,.95)', 'rgba(7,28,47,.95)']}
                            style={[styles.dayButton, active && styles.dayButtonActive]}
                          >
                            <Text style={[styles.dayButtonText, active && styles.dayButtonTextActive]}>{day} Gün</Text>
                          </LinearGradient>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}

                <View style={[styles.tabs, activePackage && styles.tabsPackage, compact && styles.tabsCompact]}>
                  {(['list', 'map'] as const).map((mode) => {
                    const active = viewMode === mode;
                    return (
                      <Pressable key={mode} onPress={() => setViewMode(mode)} style={styles.tabPressable}>
                        {active ? (
                          <LinearGradient colors={['rgba(37,111,101,.52)', 'rgba(19,50,72,.84)']} style={styles.tabActive}>
                            <Text style={styles.tabTextActive}>{mode === 'list' ? 'Liste' : 'Harita'}</Text>
                          </LinearGradient>
                        ) : <Text style={styles.tabText}>{mode === 'list' ? 'Liste' : 'Harita'}</Text>}
                      </Pressable>
                    );
                  })}
                </View>

                {!activePackage && plan.length > 1 ? (
                  <View style={[styles.planDays, compact && styles.planDaysCompact]}>
                    {plan.map((day) => {
                      const active = selectedDay === day.day;
                      return (
                        <Pressable key={day.day} onPress={() => setSelectedDay(day.day)} style={[styles.planDay, active && styles.planDayActive]}>
                          <Text style={[styles.planDayText, active && styles.planDayTextActive]}>{day.day}. Gün</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}

                <View style={[styles.progressBox, compact && styles.progressBoxCompact]}>
                  <Text style={styles.progressText}>Bugünkü rota: <Text style={styles.progressLight}>{completedCount} / {dayPlaces.length} tamamlandı</Text></Text>
                  <View style={styles.progressTrack}>
                    <LinearGradient
                      colors={[COLORS.primary, '#1BA78E']}
                      end={{ x: 1, y: 0 }}
                      start={{ x: 0, y: 0 }}
                      style={[styles.progressFill, { width: `${dayPlaces.length ? (completedCount / dayPlaces.length) * 100 : 0}%` }]}
                    />
                  </View>
                  {estimatedMinutes > 12 * 60 ? (
                    <Text style={styles.densityWarning}>Yoğun rota · yaklaşık {Math.floor(estimatedMinutes / 60)} sa {estimatedMinutes % 60} dk.</Text>
                  ) : null}
                </View>

                {viewMode === 'map' ? (
                  <View style={[styles.mapFrame, compact && styles.mapFrameCompact]}>
                    <RouteMap completedIds={completedIds} places={dayPlaces} />
                  </View>
                ) : (
                  <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {currentDay?.stops.map((stop) => {
                      const completed = completedIds.includes(stop.place.id);
                      return (
                        <View key={stop.place.id} style={styles.stopCard}>
                          <PlaceImage
                            accessibilityLabel={`${stop.place.name} rota fotoğrafı`}
                            focus={stop.place.imageFocus}
                            recyclingKey={`plan-${sourceKey}-${stop.place.id}`}
                            source={stop.place.imageUrl}
                            style={StyleSheet.absoluteFill}
                            variant="plan"
                          />
                          <LinearGradient colors={['rgba(5,27,45,.75)', 'rgba(4,25,43,.94)', 'rgba(3,20,36,.98)']} style={styles.stopOverlay}>
                            <View style={styles.stopTopRow}>
                              <Text style={styles.time}>{stop.time}</Text>
                              <View style={[styles.routeDot, completed && styles.routeDotCompleted]} />
                              <View style={styles.stopHeading}>
                                <Text numberOfLines={1} style={[styles.stopName, completed && styles.completedText]}>{stop.place.name}</Text>
                                <Text style={styles.stopMeta}>{stop.place.district} · {stop.place.durationMinutes} dk</Text>
                              </View>
                              <Ionicons color={COLORS.muted} name="chevron-forward" size={25} />
                            </View>
                            <Pressable
                              accessibilityLabel={`${stop.place.name} durağını ${completed ? 'tamamlanmadı' : 'tamamlandı'} olarak işaretle`}
                              onPress={() => onToggleCompleted(stop.place.id)}
                              style={[styles.completeButton, completed && styles.completeButtonDone]}
                            >
                              <Text style={[styles.completeButtonText, completed && styles.completeButtonTextDone]}>{completed ? 'Tamamlandı' : 'Bu yeri gezdim'}</Text>
                              <Ionicons color={completed ? COLORS.text : COLORS.primary} name={completed ? 'checkmark-circle' : 'checkmark-circle-outline'} size={25} />
                            </Pressable>
                          </LinearGradient>
                        </View>
                      );
                    })}
                  </ScrollView>
                )}
              </>
            )}
          </>
        )}
      </View>

      <RoutePackageDetailModal
        item={detailPackage}
        onClose={() => setDetailPackage(null)}
        onUse={usePackage}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: COLORS.background },
  backgroundImage: { opacity: .76, resizeMode: 'cover' },
  container: { flex: 1 },
  header: { paddingTop: 15, paddingHorizontal: 20 },
  headerCompact: { paddingTop: 8 },
  title: { color: COLORS.text, fontSize: 30, lineHeight: 35, fontWeight: '900', letterSpacing: -1 },
  titleCompact: { fontSize: 25, lineHeight: 29 },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 18, marginTop: 3 },
  subtitleCompact: { fontSize: 12, lineHeight: 16, marginTop: 1 },
  sourceSelector: { height: 52, flexDirection: 'row', marginHorizontal: 18, marginTop: 13, padding: 4, borderRadius: 20, backgroundColor: 'rgba(5,25,43,.95)', borderWidth: 1, borderColor: 'rgba(133,170,201,.58)' },
  sourceSelectorCompact: { height: 46, marginTop: 8 },
  sourceButton: { flex: 1, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  sourceButtonActive: { backgroundColor: 'rgba(37,111,101,.38)', borderWidth: 1, borderColor: 'rgba(95,236,207,.58)' },
  sourceButtonText: { color: COLORS.muted, fontSize: 13, fontWeight: '900' },
  sourceButtonTextActive: { color: COLORS.primary },
  packageList: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 28, gap: 14 },
  packageIntro: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginHorizontal: 3, marginBottom: 1 },
  activePackageBar: { marginHorizontal: 18, marginTop: 11, padding: 11, borderRadius: 19, borderWidth: 1, borderColor: 'rgba(240,178,44,.55)', backgroundColor: 'rgba(75,55,12,.46)' },
  activePackageBarCompact: { marginTop: 7, paddingVertical: 8 },
  activePackageHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  activePackageLabel: { color: COLORS.accent, fontSize: 9, fontWeight: '900', letterSpacing: .7 },
  activePackageName: { flex: 1, color: COLORS.text, fontSize: 13, fontWeight: '900' },
  activePackageActions: { flexDirection: 'row', gap: 8, marginTop: 9 },
  packageActionButton: { flex: 1, minHeight: 36, paddingHorizontal: 8, borderRadius: 13, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8,29,48,.78)' },
  customActionButton: { borderColor: COLORS.primary },
  packageActionText: { color: COLORS.muted, fontSize: 10, fontWeight: '900' },
  customActionText: { color: COLORS.primary },
  daySelector: { flexDirection: 'row', gap: 9, paddingHorizontal: 20, marginTop: 13 },
  daySelectorCompact: { marginTop: 8 },
  dayButtonShadow: { flex: 1, height: 51, borderRadius: 18, shadowColor: '#000', shadowOpacity: .42, shadowRadius: 9, shadowOffset: { width: 0, height: 5 }, elevation: 7 },
  dayButtonShadowCompact: { height: 43 },
  dayButtonShadowActive: { shadowColor: COLORS.primary, shadowOpacity: .65, shadowRadius: 12 },
  dayButton: { flex: 1, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(141,177,207,.6)', alignItems: 'center', justifyContent: 'center' },
  dayButtonActive: { borderColor: '#76F7DE', borderWidth: 1.4 },
  dayButtonText: { color: COLORS.text, fontSize: 14, fontWeight: '900' },
  dayButtonTextActive: { color: '#FFFFFF', fontSize: 16 },
  tabs: { height: 55, flexDirection: 'row', marginHorizontal: 20, marginTop: 13, padding: 4, borderRadius: 21, backgroundColor: 'rgba(5,25,43,.95)', borderWidth: 1, borderColor: 'rgba(133,170,201,.58)' },
  tabsCompact: { height: 48, marginTop: 8 },
  tabsPackage: { marginTop: 10 },
  tabPressable: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabActive: { width: '100%', height: '100%', borderRadius: 17, borderWidth: 1, borderColor: 'rgba(95,236,207,.68)', alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOpacity: .5, shadowRadius: 10 },
  tabText: { color: COLORS.muted, fontSize: 15, fontWeight: '900' },
  tabTextActive: { color: COLORS.primary, fontSize: 16, fontWeight: '900' },
  planDays: { flexDirection: 'row', gap: 9, paddingHorizontal: 20, marginTop: 11 },
  planDaysCompact: { marginTop: 7 },
  planDay: { height: 39, paddingHorizontal: 16, borderRadius: 15, backgroundColor: 'rgba(13,39,61,.92)', borderWidth: 1, borderColor: 'rgba(113,151,183,.48)', alignItems: 'center', justifyContent: 'center' },
  planDayActive: { backgroundColor: 'rgba(91,68,17,.62)', borderColor: COLORS.accent, shadowColor: COLORS.accent, shadowOpacity: .75, shadowRadius: 10, elevation: 7 },
  planDayText: { color: COLORS.muted, fontSize: 12, fontWeight: '900' },
  planDayTextActive: { color: '#FFD069' },
  progressBox: { marginHorizontal: 20, marginVertical: 11 },
  progressBoxCompact: { marginVertical: 7 },
  progressText: { color: COLORS.text, fontSize: 13, fontWeight: '900' },
  progressLight: { fontWeight: '500' },
  progressTrack: { height: 7, backgroundColor: 'rgba(15,49,76,.95)', borderRadius: 99, overflow: 'hidden', marginTop: 8 },
  progressFill: { height: '100%', minWidth: 0, borderRadius: 99 },
  densityWarning: { color: COLORS.accent, fontSize: 11, lineHeight: 16, marginTop: 7, fontWeight: '700' },
  mapFrame: { flex: 1, minHeight: 180, marginHorizontal: 14, marginBottom: 10, borderRadius: 28, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(94,236,208,.8)', shadowColor: COLORS.primary, shadowOpacity: .35, shadowRadius: 15, elevation: 10 },
  mapFrameCompact: { minHeight: 140 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 20, gap: 14 },
  stopCard: { minHeight: 205, borderRadius: 28, overflow: 'hidden', borderWidth: 1.4, borderColor: 'rgba(119,234,219,.86)', shadowColor: COLORS.primary, shadowOpacity: .25, shadowRadius: 14, elevation: 8 },
  stopOverlay: { flex: 1, zIndex: 1, minHeight: 205, borderRadius: 27, padding: 18, justifyContent: 'space-between' },
  stopTopRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  time: { width: 75, color: COLORS.text, fontSize: 15, fontWeight: '900', paddingTop: 3 },
  routeDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.primary, marginTop: 5, shadowColor: COLORS.primary, shadowOpacity: .8, shadowRadius: 7 },
  routeDotCompleted: { backgroundColor: '#7E9297', shadowOpacity: 0 },
  stopHeading: { flex: 1 },
  stopName: { color: COLORS.text, fontSize: 22, lineHeight: 27, fontWeight: '900' },
  completedText: { color: COLORS.muted, textDecorationLine: 'line-through' },
  stopMeta: { color: COLORS.muted, fontSize: 14, marginTop: 6 },
  completeButton: { alignSelf: 'center', minWidth: 202, height: 51, paddingHorizontal: 20, borderRadius: 18, borderWidth: 1.3, borderColor: COLORS.primary, backgroundColor: 'rgba(9,44,57,.72)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 13, shadowColor: COLORS.primary, shadowOpacity: .26, shadowRadius: 10 },
  completeButtonDone: { backgroundColor: 'rgba(47,151,132,.48)' },
  completeButtonText: { color: COLORS.primary, fontSize: 15, fontWeight: '900' },
  completeButtonTextDone: { color: COLORS.text },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 18 },
  emptyIconBox: { width: 76, height: 76, borderRadius: 38, borderWidth: 1, borderColor: COLORS.primary, backgroundColor: 'rgba(72,226,197,.1)', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: COLORS.text, fontSize: 20, fontWeight: '900', textAlign: 'center', marginTop: 16 },
  emptyText: { color: COLORS.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  explorePackagesButton: { minHeight: 50, marginTop: 18, paddingHorizontal: 20, borderRadius: 17, backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  explorePackagesText: { color: '#05241F', fontSize: 14, fontWeight: '900' },
});
