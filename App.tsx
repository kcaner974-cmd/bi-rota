import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import { BottomNav } from './src/components/BottomNav';
import { DrawerMenu } from './src/components/DrawerMenu';
import { PlaceDetailModal } from './src/components/PlaceDetailModal';
import { PLACES } from './src/data/places';
import { ROUTE_PACKAGES } from './src/data/routePackages';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { PlanScreen } from './src/screens/PlanScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SavedScreen } from './src/screens/SavedScreen';
import { COLORS } from './src/theme';
import type { Place, PlaceCategory, PlanProgressKey, PlanSource, TabKey } from './src/types';
import { SwipeDirection } from './src/components/PlaceCard';
import { getPlanProgressKey, resolvePlacesByIds } from './src/utils/routePlanning';

const places = PLACES;
const EMPTY_COMPLETED_IDS: string[] = [];

export default function App() {
  const [started, setStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('discover');
  const [dayCount, setDayCount] = useState(2);
  const [selectedCategories, setSelectedCategories] = useState<PlaceCategory[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [savedPlaceIds, setSavedPlaceIds] = useState<string[]>([]);
  const [planSource, setPlanSource] = useState<PlanSource>({ type: 'custom' });
  const [completedIdsByPlan, setCompletedIdsByPlan] = useState<Partial<Record<PlanProgressKey, string[]>>>({
    custom: [],
  });
  const [detailPlace, setDetailPlace] = useState<Place | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredPlaces = useMemo(() => {
    if (selectedCategories.length === 0) return places;
    return places.filter((place) =>
      selectedCategories.some((category) => place.category === category || place.tags.includes(category)),
    );
  }, [selectedCategories]);
  const savedPlaces = useMemo(
    () => resolvePlacesByIds(savedPlaceIds, places, 'Kullanıcı listesi'),
    [savedPlaceIds],
  );
  const activePlanKey = getPlanProgressKey(planSource);
  const completedPlaceIds = completedIdsByPlan[activePlanKey] ?? EMPTY_COMPLETED_IDS;

  useEffect(() => {
    if (!__DEV__) return;

    console.log('Toplam mekân sayısı:', places.length);
    console.log('Gösterilen mekân sayısı:', filteredPlaces.length);
    console.log('Gösterilen mekânlar:', filteredPlaces.map((place) => place.name));
  }, [filteredPlaces]);

  const currentPlace = filteredPlaces[cardIndex];
  const nextPlace = filteredPlaces[cardIndex + 1];

  const addPlace = useCallback((place: Place) => {
    setSavedPlaceIds((current) => current.includes(place.id) ? current : [...current, place.id]);
  }, []);

  const handleSwipe = useCallback((direction: SwipeDirection) => {
    if (direction === 'right' && currentPlace) addPlace(currentPlace);
    setCardIndex((current) => current + 1);
  }, [addPlace, currentPlace]);

  const removePlace = useCallback((id: string) => {
    setSavedPlaceIds((current) => current.filter((placeId) => placeId !== id));
    setCompletedIdsByPlan((current) => ({
      ...current,
      custom: (current.custom ?? []).filter((placeId) => placeId !== id),
    }));
  }, []);

  const toggleCompleted = useCallback((id: string) => {
    setCompletedIdsByPlan((current) => {
      const completedIds = current[activePlanKey] ?? [];
      const nextCompletedIds = completedIds.includes(id)
        ? completedIds.filter((placeId) => placeId !== id)
        : [...completedIds, id];
      return { ...current, [activePlanKey]: nextCompletedIds };
    });
  }, [activePlanKey]);

  const selectCustomPlan = useCallback(() => setPlanSource({ type: 'custom' }), []);

  const selectRoutePackage = useCallback((packageId: string) => {
    if (!ROUTE_PACKAGES.some((routePackage) => routePackage.id === packageId)) {
      if (__DEV__) console.warn(`Hazır rota paketi bulunamadı: ${packageId}`);
      return;
    }
    setPlanSource({ type: 'package', packageId });
  }, []);

  const openCustomPlan = useCallback(() => {
    setPlanSource({ type: 'custom' });
    setActiveTab('plan');
  }, []);

  const resetAll = useCallback(() => {
    setStarted(false);
    setActiveTab('discover');
    setDayCount(2);
    setSelectedCategories([]);
    setCardIndex(0);
    setSavedPlaceIds([]);
    setPlanSource({ type: 'custom' });
    setCompletedIdsByPlan({ custom: [] });
    setDetailPlace(null);
    setDrawerOpen(false);
  }, []);

  if (!started) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        <OnboardingScreen
          onComplete={(days, categories) => {
            setDayCount(days);
            setSelectedCategories(categories);
            setStarted(true);
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        {activeTab === 'discover' ? (
          <DiscoverScreen
            allPlaces={places}
            currentPlace={currentPlace}
            nextPlace={nextPlace}
            onInfo={setDetailPlace}
            onOpenMenu={() => setDrawerOpen(true)}
            onRestart={() => setCardIndex(0)}
            onSwipe={handleSwipe}
          />
        ) : null}
        {activeTab === 'saved' ? (
          <SavedScreen places={savedPlaces} onCreatePlan={openCustomPlan} onRemove={removePlace} />
        ) : null}
        {activeTab === 'plan' ? (
          <PlanScreen
            allPlaces={places}
            completedIds={completedPlaceIds}
            dayCount={dayCount}
            onDayCountChange={setDayCount}
            onSelectCustom={selectCustomPlan}
            onSelectPackage={selectRoutePackage}
            onToggleCompleted={toggleCompleted}
            places={savedPlaces}
            planSource={planSource}
            routePackages={ROUTE_PACKAGES}
          />
        ) : null}
        {activeTab === 'profile' ? (
          <ProfileScreen dayCount={dayCount} onReset={resetAll} selectedCategories={selectedCategories} />
        ) : null}
      </View>
      <BottomNav activeTab={activeTab} onChange={setActiveTab} savedCount={savedPlaceIds.length} />
      <DrawerMenu visible={drawerOpen} onClose={() => setDrawerOpen(false)} onNavigate={setActiveTab} />
      <PlaceDetailModal
        onClose={() => setDetailPlace(null)}
        onSave={(place) => {
          addPlace(place);
          setDetailPlace(null);
        }}
        place={detailPlace}
        saved={detailPlace ? savedPlaceIds.includes(detailPlace.id) : false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, minHeight: 0 },
});
