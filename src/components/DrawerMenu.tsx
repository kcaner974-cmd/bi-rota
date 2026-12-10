import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { TabKey } from '../types';

type Props = { visible: boolean; onClose: () => void; onNavigate: (tab: TabKey) => void };
type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ITEMS: Array<{ label: string; tab: TabKey; icon: IconName }> = [
  { label: 'Keşfet', tab: 'discover', icon: 'locate-outline' },
  { label: 'Gezi Listem', tab: 'saved', icon: 'heart-outline' },
  { label: 'Gezi Planım', tab: 'plan', icon: 'map-outline' },
  { label: 'Tercihlerim', tab: 'profile', icon: 'settings-outline' },
];

export function DrawerMenu({ visible, onClose, onNavigate }: Props) {
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <LinearGradient colors={['#102F49', '#061727']} style={styles.drawer}>
          <View style={styles.brandBox}>
            <View style={styles.brandIcon}><Ionicons color={COLORS.accent} name="locate-outline" size={28} /></View>
            <View style={styles.brandText}>
              <Text style={styles.brand}>Bi’ Rota</Text>
              <Text style={styles.brandSub}>İstanbul’u kendi rotanla keşfet.</Text>
            </View>
          </View>

          {ITEMS.map((item) => (
            <Pressable key={item.label} onPress={() => { onNavigate(item.tab); onClose(); }} style={styles.item}>
              <Ionicons color={COLORS.primary} name={item.icon} size={23} />
              <Text style={styles.itemText}>{item.label}</Text>
              <Ionicons color={COLORS.muted} name="chevron-forward" size={20} />
            </Pressable>
          ))}

          <View style={styles.footer}>
            <Ionicons color={COLORS.accent} name="information-circle-outline" size={24} />
            <Text style={styles.footerText}>Saatler ve ücretler değişebilir. Ziyaretten önce resmî kaynağı kontrol et.</Text>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,7,15,.72)' },
  drawer: { width: '84%', maxWidth: 360, height: '100%', paddingTop: 60, paddingHorizontal: 19, borderRightWidth: 1, borderRightColor: 'rgba(141,183,216,.58)', shadowColor: '#000', shadowOpacity: .6, shadowRadius: 22, elevation: 18 },
  brandBox: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: COLORS.border, marginBottom: 17 },
  brandIcon: { width: 51, height: 51, borderRadius: 18, borderWidth: 1, borderColor: COLORS.accent, backgroundColor: 'rgba(240,178,44,.08)', alignItems: 'center', justifyContent: 'center' },
  brandText: { flex: 1 },
  brand: { color: COLORS.primary, fontSize: 27, fontWeight: '900' },
  brandSub: { color: COLORS.muted, fontSize: 11, marginTop: 3 },
  item: { height: 59, flexDirection: 'row', gap: 13, alignItems: 'center', borderRadius: 19, paddingHorizontal: 14, marginBottom: 7, borderWidth: 1, borderColor: 'rgba(123,161,191,.22)', backgroundColor: 'rgba(8,29,47,.52)' },
  itemText: { flex: 1, color: COLORS.text, fontSize: 15, fontWeight: '800' },
  footer: { marginTop: 'auto', marginBottom: 34, flexDirection: 'row', gap: 10, backgroundColor: 'rgba(240,178,44,.08)', borderWidth: 1, borderColor: 'rgba(240,178,44,.3)', borderRadius: 19, padding: 14 },
  footerText: { flex: 1, color: COLORS.muted, fontSize: 11, lineHeight: 17 },
});
