import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { FlatList, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { PlaceImage } from '../components/PlaceImage';
import { COLORS } from '../theme';
import type { Place } from '../types';

type Props = { places: Place[]; onRemove: (id: string) => void; onCreatePlan: () => void };

export function SavedScreen({ places, onRemove, onCreatePlan }: Props) {
  return (
    <View style={styles.container}>
      <View pointerEvents="none" style={styles.backgroundLayer}>
        <ImageBackground
          resizeMode="cover"
          source={require('../../assets/istanbul-night-background.png')}
          style={styles.backgroundImage}
        />
      </View>
      <View pointerEvents="none" style={styles.backgroundOverlay} />

      <View style={styles.contentLayer}>
        <View style={styles.header}>
          <Text style={styles.title}>Gezi Listem</Text>
          <View style={styles.countPill}>
            <Text style={styles.count}>{places.length} mekân</Text>
          </View>
        </View>

        <FlatList
          contentContainerStyle={places.length === 0 ? styles.emptyList : styles.list}
          data={places}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIconBox}>
                <Ionicons color={COLORS.primary} name="heart-outline" size={43} />
              </View>
              <Text style={styles.emptyTitle}>Listen henüz boş</Text>
              <Text style={styles.emptyText}>Keşfet ekranında kalp düğmesine dokunarak mekân ekleyebilirsin.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <PlaceImage
                accessibilityLabel={`${item.name} küçük fotoğrafı`}
                focus={item.imageFocus}
                recyclingKey={`saved-${item.id}`}
                source={item.imageUrl}
                style={styles.thumbnail}
                variant="thumbnail"
              />
              <View style={styles.details}>
                <Text numberOfLines={1} style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>{item.district} · {item.durationMinutes} dk</Text>
                <Text style={styles.category}>{item.category}</Text>
              </View>
              <Pressable accessibilityLabel={`${item.name} mekânını listeden çıkar`} onPress={() => onRemove(item.id)} style={styles.removeButton}>
                <Ionicons color={COLORS.coral} name="trash-outline" size={21} />
              </Pressable>
            </View>
          )}
        />

        {places.length > 0 ? (
          <Pressable onPress={onCreatePlan} style={styles.planShadow}>
            <LinearGradient colors={['#43C4A4', '#23977B']} end={{ x: 1, y: 0 }} start={{ x: 0, y: 0 }} style={styles.planButton}>
              <Ionicons color="#FFFFFF" name="map-outline" size={23} />
              <Text style={styles.planText}>Gezi Planı Oluştur</Text>
            </LinearGradient>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative', overflow: 'visible', backgroundColor: COLORS.background },
  backgroundLayer: { ...StyleSheet.absoluteFill, bottom: -84, zIndex: 0 },
  backgroundImage: { ...StyleSheet.absoluteFill },
  backgroundOverlay: { ...StyleSheet.absoluteFill, bottom: -84, zIndex: 1, backgroundColor: 'rgba(2,16,29,.58)' },
  contentLayer: { flex: 1, zIndex: 2 },
  header: { paddingTop: 22, paddingHorizontal: 20, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: COLORS.text, fontSize: 33, fontWeight: '900', letterSpacing: -1 },
  countPill: { height: 34, paddingHorizontal: 13, borderRadius: 17, borderWidth: 1, borderColor: COLORS.border, backgroundColor: 'rgba(15,43,65,.85)', alignItems: 'center', justifyContent: 'center' },
  count: { color: COLORS.primary, fontSize: 12, fontWeight: '900' },
  list: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: 94 },
  emptyList: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  row: { minHeight: 104, flexDirection: 'row', alignItems: 'center', marginBottom: 12, padding: 11, borderRadius: 23, borderWidth: 1, borderColor: 'rgba(139,181,214,.34)', backgroundColor: 'rgba(7,29,47,.72)', shadowColor: '#000711', shadowOpacity: .28, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 6, overflow: 'hidden' },
  thumbnail: { width: 82, height: 82, borderRadius: 19, backgroundColor: '#10283D' },
  details: { flex: 1, marginLeft: 13 },
  name: { color: COLORS.text, fontSize: 17, fontWeight: '900' },
  meta: { color: COLORS.muted, fontSize: 12, marginTop: 5 },
  category: { color: COLORS.primary, fontSize: 12, fontWeight: '900', marginTop: 8 },
  removeButton: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: 'rgba(255,124,124,.5)', backgroundColor: 'rgba(255,124,124,.1)', alignItems: 'center', justifyContent: 'center' },
  empty: { width: '100%', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 28, paddingVertical: 30, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(139,181,214,.34)', backgroundColor: 'rgba(7,29,47,.68)', shadowColor: '#000711', shadowOpacity: .25, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
  emptyIconBox: { width: 82, height: 82, borderRadius: 41, borderWidth: 1.5, borderColor: COLORS.primary, backgroundColor: 'rgba(72,226,197,.1)', alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOpacity: .32, shadowRadius: 13 },
  emptyTitle: { color: COLORS.text, fontSize: 22, fontWeight: '900', marginTop: 17 },
  emptyText: { color: COLORS.muted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8 },
  planShadow: { position: 'absolute', left: 18, right: 18, bottom: 14, borderRadius: 23, shadowColor: COLORS.primary, shadowOpacity: .4, shadowRadius: 13, shadowOffset: { width: 0, height: 7 }, elevation: 10 },
  planButton: { height: 62, borderRadius: 23, borderWidth: 1.3, borderColor: 'rgba(225,255,248,.86)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11 },
  planText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
});
