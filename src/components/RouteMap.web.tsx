import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { Place } from '../types';

type Props = {
  places: Place[];
  completedIds: string[];
};

export function RouteMap({ places, completedIds }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rota sırası</Text>
      <Text style={styles.description}>Etkileşimli harita iOS ve Android uygulamasında kullanılabilir.</Text>
      <ScrollView contentContainerStyle={styles.stops} style={styles.stopList}>
        {places.map((place, index) => {
          const completed = completedIds.includes(place.id);
          return (
            <View key={place.id} style={styles.stop}>
              <View style={[styles.marker, completed && styles.markerCompleted]}>
                <Text style={[styles.markerText, completed && styles.markerTextCompleted]}>{index + 1}</Text>
              </View>
              <View style={styles.stopText}>
                <Text style={[styles.name, completed && styles.completed]}>{place.name}</Text>
                <Text style={styles.district}>{place.district}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1F30', paddingHorizontal: 24, paddingTop: 22 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  description: { color: COLORS.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  stopList: { width: '100%', maxWidth: 440, alignSelf: 'center', marginTop: 18 },
  stops: { paddingBottom: 22, gap: 10 },
  stop: { flexDirection: 'row', alignItems: 'center' },
  marker: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  markerCompleted: { backgroundColor: '#647875' },
  markerText: { color: '#05241F', fontSize: 13, fontWeight: '900' },
  markerTextCompleted: { color: '#FFFFFF' },
  stopText: { flex: 1, marginLeft: 11 },
  name: { color: COLORS.text, fontSize: 15, fontWeight: '800' },
  completed: { color: COLORS.muted, textDecorationLine: 'line-through' },
  district: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
});
