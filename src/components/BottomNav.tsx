import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { TabKey } from '../types';

type Props = { activeTab: TabKey; savedCount: number; onChange: (tab: TabKey) => void };
type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ITEMS: Array<{ key: TabKey; label: string; icon: IconName; activeIcon: IconName }> = [
  { key: 'discover', label: 'Keşfet', icon: 'locate-outline', activeIcon: 'locate' },
  { key: 'saved', label: 'Listem', icon: 'heart-outline', activeIcon: 'heart' },
  { key: 'plan', label: 'Planım', icon: 'stop-outline', activeIcon: 'stop' },
  { key: 'profile', label: 'Profil', icon: 'person-circle-outline', activeIcon: 'person-circle' },
];

export function BottomNav({ activeTab, savedCount, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={['rgba(17,43,66,.98)', 'rgba(4,20,35,.99)']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.container}
      >
        {ITEMS.map((item) => {
          const active = activeTab === item.key;
          const count = item.key === 'saved' && savedCount > 0 ? savedCount : null;
          return (
            <Pressable
              accessibilityRole="tab"
              key={item.key}
              onPress={() => onChange(item.key)}
              style={styles.item}
            >
              <View style={styles.iconWrap}>
                <Ionicons color={active ? COLORS.primary : '#A2B2C5'} name={active ? item.activeIcon : item.icon} size={26} />
                {count ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.label, active && styles.activeText]}>{item.label}</Text>
              {active ? <View style={styles.activeLine} /> : null}
            </Pressable>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { zIndex: 20, backgroundColor: 'transparent', paddingHorizontal: 10, paddingTop: 4, paddingBottom: 4 },
  container: { height: 76, flexDirection: 'row', borderWidth: 1, borderColor: 'rgba(160,200,230,.42)', borderRadius: 24, paddingHorizontal: 4, shadowColor: '#000', shadowOpacity: 0.38, shadowRadius: 13, shadowOffset: { width: 0, height: 7 }, elevation: 12, overflow: 'visible' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 4 },
  iconWrap: { position: 'relative' },
  label: { color: '#A2B2C5', fontSize: 11, lineHeight: 14, fontWeight: '700', marginTop: 3 },
  activeText: { color: COLORS.primary, fontWeight: '900' },
  activeLine: { width: 29, height: 3, borderRadius: 99, backgroundColor: COLORS.primary, marginTop: 4, shadowColor: COLORS.primary, shadowOpacity: 0.5, shadowRadius: 4 },
  badge: { position: 'absolute', top: -8, right: -13, minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, backgroundColor: '#E54F47', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#FF8A82' },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
});
