import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { EdgePadding, Marker, Polyline } from 'react-native-maps';
import { COLORS } from '../theme';
import { Place } from '../types';
import { getMapRegion } from '../utils/routePlanning';

type Props = {
  places: Place[];
  completedIds: string[];
};

type RouteCoordinate = {
  latitude: number;
  longitude: number;
};

type MapLayout = {
  width: number;
  height: number;
};

const ROUTE_EDGE_PADDING: EdgePadding = {
  top: 70,
  right: 50,
  bottom: 110,
  left: 50,
};

const SINGLE_PLACE_REGION_DELTA = {
  latitudeDelta: 0.018,
  longitudeDelta: 0.018,
};

const SELECTED_PLACE_REGION_DELTA = {
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

const CAMERA_ANIMATION_DURATION = 450;

function coordinateForPlace(place: Place): RouteCoordinate {
  return { latitude: place.latitude, longitude: place.longitude };
}

export function RouteMap({ places, completedIds }: Props) {
  const mapRef = useRef<MapView | null>(null);
  const initialRegion = useRef(getMapRegion(places)).current;
  const coordinatesRef = useRef<RouteCoordinate[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [mapLayout, setMapLayout] = useState<MapLayout>({ width: 0, height: 0 });
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(places[0]?.id ?? null);

  const coordinates = useMemo<RouteCoordinate[]>(
    () => places.map(coordinateForPlace),
    [places],
  );
  const completedIdSet = useMemo(() => new Set(completedIds), [completedIds]);
  const routeKey = useMemo(
    () => places.map((place) => `${place.id}:${place.latitude}:${place.longitude}`).join('|'),
    [places],
  );
  const layoutReady = mapLayout.width > 0 && mapLayout.height > 0;
  const layoutKey = `${mapLayout.width}x${mapLayout.height}`;

  coordinatesRef.current = coordinates;

  const showEntireRoute = useCallback((animated = true) => {
    const map = mapRef.current;
    const currentCoordinates = coordinatesRef.current;
    if (!map || !mapReady || !layoutReady || currentCoordinates.length === 0) return;

    if (currentCoordinates.length === 1) {
      map.animateToRegion(
        { ...currentCoordinates[0]!, ...SINGLE_PLACE_REGION_DELTA },
        animated ? CAMERA_ANIMATION_DURATION : 0,
      );
      return;
    }

    map.fitToCoordinates(currentCoordinates, {
      edgePadding: ROUTE_EDGE_PADDING,
      animated,
    });
  }, [layoutReady, mapReady]);

  const focusOnPlace = useCallback((place: Place) => {
    setSelectedPlaceId(place.id);
    const map = mapRef.current;
    if (!map || !mapReady || !layoutReady) return;

    map.animateToRegion(
      { ...coordinateForPlace(place), ...SELECTED_PLACE_REGION_DELTA },
      CAMERA_ANIMATION_DURATION,
    );
  }, [layoutReady, mapReady]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const width = Math.round(event.nativeEvent.layout.width);
    const height = Math.round(event.nativeEvent.layout.height);
    if (width <= 0 || height <= 0) return;

    setMapLayout((current) => (
      current.width === width && current.height === height ? current : { width, height }
    ));
  }, []);

  const handleMapReady = useCallback(() => setMapReady(true), []);

  useEffect(() => {
    setSelectedPlaceId((current) => (
      current && places.some((place) => place.id === current) ? current : places[0]?.id ?? null
    ));
  }, [routeKey, places]);

  useEffect(() => {
    showEntireRoute(true);
  }, [layoutKey, routeKey, showEntireRoute]);

  return (
    <View style={styles.container}>
      <MapView
        initialRegion={initialRegion}
        onLayout={handleLayout}
        onMapReady={handleMapReady}
        ref={mapRef}
        style={styles.map}
      >
        {places.map((place, index) => {
          const completed = completedIdSet.has(place.id);
          const selected = selectedPlaceId === place.id;
          return (
            <Marker
              anchor={{ x: 0.5, y: 1 }}
              coordinate={coordinateForPlace(place)}
              description={completed ? `${place.district} · Tamamlandı` : place.district}
              key={place.id}
              onPress={() => setSelectedPlaceId(place.id)}
              title={`${index + 1}. ${place.name}`}
              zIndex={selected ? places.length + 100 : places.length - index}
            >
              <View style={styles.markerContainer}>
                <View style={[
                  styles.marker,
                  completed && styles.markerCompleted,
                  selected && styles.markerSelected,
                ]}>
                  <Text style={[styles.markerText, completed && styles.markerTextCompleted]}>
                    {completed ? '✓' : index + 1}
                  </Text>
                </View>
                <View style={[styles.markerTip, completed && styles.markerTipCompleted]} />
              </View>
            </Marker>
          );
        })}

        {coordinates.length > 1 ? (
          <Polyline
            coordinates={coordinates}
            strokeColor={COLORS.primary}
            strokeWidth={4}
          />
        ) : null}
      </MapView>

      <Pressable
        accessibilityLabel="Bütün rota duraklarını haritada göster"
        onPress={() => showEntireRoute(true)}
        style={styles.showRouteButton}
      >
        <Text style={styles.showRouteButtonText}>Tüm rotayı göster</Text>
      </Pressable>

      {places.length > 0 ? (
        <ScrollView
          contentContainerStyle={styles.stopSelectorContent}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.stopSelector}
        >
          {places.map((place, index) => {
            const completed = completedIdSet.has(place.id);
            const selected = selectedPlaceId === place.id;
            return (
              <Pressable
                accessibilityLabel={`${index + 1}. durak, ${place.name}, ${place.district}`}
                key={place.id}
                onPress={() => focusOnPlace(place)}
                style={[
                  styles.stopCard,
                  completed && styles.stopCardCompleted,
                  selected && styles.stopCardSelected,
                ]}
              >
                <View style={[styles.stopNumber, completed && styles.stopNumberCompleted]}>
                  <Text style={styles.stopNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.stopDetails}>
                  <Text numberOfLines={1} style={[styles.stopName, completed && styles.stopNameCompleted]}>
                    {place.name}
                  </Text>
                  <Text numberOfLines={1} style={styles.stopDistrict}>{place.district}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1F30' },
  map: { ...StyleSheet.absoluteFill },
  showRouteButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(230,255,250,.9)',
    backgroundColor: 'rgba(5,31,48,.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00101B',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 7,
  },
  showRouteButtonText: { color: COLORS.text, fontSize: 12, fontWeight: '900' },
  markerContainer: { width: 46, alignItems: 'center', paddingBottom: 2 },
  marker: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#001018',
    shadowOpacity: 0.45,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  markerCompleted: { backgroundColor: '#647875' },
  markerSelected: { borderColor: COLORS.accent, transform: [{ scale: 1.08 }] },
  markerText: { color: '#05241F', fontSize: 14, fontWeight: '900' },
  markerTextCompleted: { color: '#FFFFFF', fontSize: 17 },
  markerTip: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLORS.primary,
  },
  markerTipCompleted: { borderTopColor: '#647875' },
  stopSelector: { position: 'absolute', left: 0, right: 0, bottom: 10 },
  stopSelectorContent: { paddingHorizontal: 12, gap: 9 },
  stopCard: {
    width: 174,
    minHeight: 68,
    padding: 9,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(123,171,204,.72)',
    backgroundColor: 'rgba(5,31,48,.94)',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#00101B',
    shadowOpacity: 0.34,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  stopCardCompleted: { backgroundColor: 'rgba(54,76,78,.95)' },
  stopCardSelected: { borderColor: COLORS.accent, borderWidth: 2 },
  stopNumber: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopNumberCompleted: { backgroundColor: '#647875' },
  stopNumberText: { color: '#05241F', fontSize: 13, fontWeight: '900' },
  stopDetails: { flex: 1, minWidth: 0, marginLeft: 9 },
  stopName: { color: COLORS.text, fontSize: 13, fontWeight: '900' },
  stopNameCompleted: { color: COLORS.muted, textDecorationLine: 'line-through' },
  stopDistrict: { color: COLORS.muted, fontSize: 11, marginTop: 3 },
});
