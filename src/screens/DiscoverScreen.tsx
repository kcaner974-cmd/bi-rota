import React, { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  FlatList,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { PlaceCard, SwipeDirection } from "../components/PlaceCard";
import { Place } from "../types";
import { COLORS } from "../theme";
import { placeImageSource } from "../utils/placeImageSource";

type Props = {
  currentPlace?: Place;
  nextPlace?: Place;
  allPlaces: Place[];
  onSwipe: (direction: SwipeDirection) => void;
  onInfo: (place: Place) => void;
  onRestart: () => void;
  onOpenMenu: () => void;
};

function distanceKm(a: Place, b: Place) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earth = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return earth * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function DiscoverScreen({
  currentPlace,
  nextPlace,
  allPlaces,
  onSwipe,
  onInfo,
  onRestart,
  onOpenMenu,
}: Props) {
  const { height, width } = useWindowDimensions();
  const compact = height < 760 || width < 380;
  const [query, setQuery] = useState("");
  const [centerPlace, setCenterPlace] = useState<Place | null>(null);
  const [radius, setRadius] = useState(5);

  const searchMatches = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("tr-TR");
    if (!normalized) return [];
    return allPlaces.filter((place) =>
      [place.name, place.district, place.category, ...place.tags]
        .join(" ")
        .toLocaleLowerCase("tr-TR")
        .includes(normalized),
    );
  }, [allPlaces, query]);

  const nearby = useMemo(() => {
    if (!centerPlace) return [];
    return allPlaces
      .filter((place) => place.id !== centerPlace.id)
      .map((place) => ({ place, distance: distanceKm(centerPlace, place) }))
      .filter((item) => item.distance <= radius)
      .sort((a, b) => a.distance - b.distance);
  }, [allPlaces, centerPlace, radius]);

  return (
    <View style={styles.container}>
      <View pointerEvents="none" style={styles.backgroundLayer}>
        <ImageBackground
          resizeMode="cover"
          source={require("../../assets/istanbul-night-background.png")}
          style={styles.backgroundImage}
        />
      </View>
      <View pointerEvents="none" style={styles.backgroundOverlay} />

      <View style={styles.contentLayer}>
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Menüyü aç"
            onPress={onOpenMenu}
            style={styles.headerButton}
          >
            <Ionicons color={COLORS.text} name="menu" size={25} />
          </Pressable>
          <View style={styles.brandRow}>
            <Text style={styles.brand}>Bi’ Rota</Text>
          </View>
          <View style={styles.moonButton}>
            <Ionicons color="#91A5B9" name="moon-outline" size={23} />
          </View>
        </View>

        <View style={styles.searchBox}>
          <Ionicons
            color={COLORS.primary}
            name="search-outline"
            size={27}
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Bir yer veya bölge ara…"
            placeholderTextColor={COLORS.muted}
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              setCenterPlace(null);
            }}
            style={styles.searchInput}
          />
          {query ? (
            <Pressable
              onPress={() => {
                setQuery("");
                setCenterPlace(null);
              }}
            >
              <Ionicons color={COLORS.muted} name="close-circle" size={24} />
            </Pressable>
          ) : null}
        </View>

        {query && !centerPlace ? (
          <View style={styles.searchResults}>
            <Text style={styles.resultTitle}>Arama sonuçları</Text>
            {searchMatches.length === 0 ? (
              <Text style={styles.noResult}>
                Bu adla kayıtlı bir mekân bulunamadı.
              </Text>
            ) : (
              <FlatList
                data={searchMatches}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setCenterPlace(item);
                      setQuery(item.name);
                    }}
                    style={styles.resultRow}
                  >
                    <Image
                      source={placeImageSource(item.imageUrl)}
                      style={styles.resultImage}
                    />
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultName}>{item.name}</Text>
                      <Text style={styles.resultMeta}>
                        {item.district} · {item.category}
                      </Text>
                    </View>
                    <Text style={styles.resultArrow}>›</Text>
                  </Pressable>
                )}
              />
            )}
          </View>
        ) : centerPlace ? (
          <View style={styles.nearbyPanel}>
            <View style={styles.nearbyHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nearbyTitle}>
                  {centerPlace.name} çevresinde
                </Text>
                <Text style={styles.nearbySub}>
                  {nearby.length} yakın mekân bulundu
                </Text>
              </View>
              <Pressable onPress={() => onInfo(centerPlace)}>
                <Text style={styles.centerInfo}>Detay</Text>
              </Pressable>
            </View>
            <View style={styles.radiusRow}>
              {[1, 3, 5, 10].map((value) => (
                <Pressable
                  key={value}
                  onPress={() => setRadius(value)}
                  style={[
                    styles.radius,
                    radius === value && styles.radiusActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.radiusText,
                      radius === value && styles.radiusTextActive,
                    ]}
                  >
                    {value} km
                  </Text>
                </Pressable>
              ))}
            </View>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={nearby}
              keyExtractor={(item) => item.place.id}
              contentContainerStyle={styles.nearbyList}
              ListEmptyComponent={
                <Text style={styles.noResult}>
                  Bu mesafede başka kayıtlı yer yok.
                </Text>
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => onInfo(item.place)}
                  style={styles.nearbyCard}
                >
                  <Image
                    source={placeImageSource(item.place.imageUrl)}
                    style={styles.nearbyImage}
                  />
                  <Text numberOfLines={1} style={styles.nearbyName}>
                    {item.place.name}
                  </Text>
                  <Text style={styles.nearbyDistance}>
                    {item.distance.toFixed(1)} km
                  </Text>
                </Pressable>
              )}
            />
            <Pressable
              onPress={() => {
                setQuery("");
                setCenterPlace(null);
              }}
              style={styles.backDiscover}
            >
              <Text style={styles.backDiscoverText}>
                Kaydırmalı keşfete dön
              </Text>
            </Pressable>
          </View>
        ) : currentPlace ? (
          <ScrollView
            bounces={false}
            contentContainerStyle={[
              styles.cardScrollContent,
              compact && styles.cardScrollContentCompact,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.cardScroll}
          >
            <PlaceCard
              key={currentPlace.id}
              place={currentPlace}
              nextPlace={nextPlace}
              onSwipe={onSwipe}
              onInfo={() => onInfo(currentPlace)}
            />
          </ScrollView>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>✓</Text>
            <Text style={styles.emptyTitle}>Tüm mekânlara baktın</Text>
            <Text style={styles.emptyText}>
              Listene eklediklerinden şimdi bir gezi planı oluşturabilirsin.
            </Text>
            <Pressable onPress={onRestart} style={styles.restartButton}>
              <Text style={styles.restartText}>Kartları Yeniden Başlat</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
    overflow: "visible",
    backgroundColor: COLORS.background,
  },
  backgroundLayer: { ...StyleSheet.absoluteFill, bottom: -84, zIndex: 0 },
  backgroundImage: { ...StyleSheet.absoluteFill },
  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    bottom: -84,
    zIndex: 1,
    backgroundColor: "rgba(2,16,29,.58)",
  },
  contentLayer: { flex: 1, zIndex: 2 },
  header: {
    height: 54,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(142,178,207,.3)",
    backgroundColor: "rgba(12,38,58,.78)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.24,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  moonButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: COLORS.primary,
    fontSize: 27,
    lineHeight: 33,
    fontWeight: "900",
    letterSpacing: -1,
  },
  searchBox: {
    marginHorizontal: 18,
    marginTop: 8,
    marginBottom: 12,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(16,40,61,.84)",
    borderWidth: 1,
    borderColor: "rgba(143,180,209,.3)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOpacity: 0.24,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  searchIcon: { marginRight: 10 },
  searchInput: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    color: COLORS.text,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "600",
  },
  cardScroll: { flex: 1 },
  cardScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingTop: 2,
    paddingBottom: 12,
  },
  cardScrollContentCompact: {
    justifyContent: "flex-start",
    paddingTop: 0,
    paddingBottom: 10,
  },
  searchResults: { flex: 1, padding: 16 },
  resultTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 10,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 9,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  resultImage: { width: 60, height: 60, borderRadius: 12 },
  resultInfo: { flex: 1, marginLeft: 11 },
  resultName: { color: COLORS.text, fontSize: 15, fontWeight: "900" },
  resultMeta: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  resultArrow: { color: COLORS.primary, fontSize: 28 },
  noResult: { color: COLORS.muted, fontSize: 13, paddingVertical: 12 },
  nearbyPanel: { flex: 1, paddingTop: 14 },
  nearbyHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  nearbyTitle: { color: COLORS.text, fontSize: 20, fontWeight: "900" },
  nearbySub: { color: COLORS.muted, fontSize: 12, marginTop: 3 },
  centerInfo: { color: COLORS.primary, fontWeight: "900" },
  radiusRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 18,
    marginTop: 14,
  },
  radius: {
    flex: 1,
    height: 37,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radiusActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  radiusText: { color: COLORS.text, fontSize: 12, fontWeight: "800" },
  radiusTextActive: { color: "#05241F" },
  nearbyList: { paddingHorizontal: 18, paddingTop: 16 },
  nearbyCard: {
    width: 166,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    overflow: "hidden",
    marginRight: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingBottom: 11,
  },
  nearbyImage: { width: "100%", height: 116 },
  nearbyName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "900",
    marginHorizontal: 10,
    marginTop: 9,
  },
  nearbyDistance: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
    marginHorizontal: 10,
    marginTop: 4,
  },
  backDiscover: {
    margin: 18,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  backDiscoverText: { color: COLORS.primary, fontWeight: "900" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 42,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    textAlign: "center",
    lineHeight: 74,
    borderRadius: 38,
    overflow: "hidden",
    backgroundColor: COLORS.successSoft,
    color: COLORS.primary,
    fontSize: 38,
    fontWeight: "900",
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "900",
    marginTop: 20,
  },
  emptyText: {
    color: COLORS.muted,
    textAlign: "center",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  restartButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 14,
    marginTop: 22,
  },
  restartText: { color: "#05241F", fontWeight: "900" },
});
