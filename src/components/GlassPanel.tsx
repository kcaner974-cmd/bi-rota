import React, { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../theme';

type Glow = 'cyan' | 'gold' | 'coral' | 'none';

type Props = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  glow?: Glow;
}>;

const GLOW_COLORS: Record<Glow, string> = {
  cyan: COLORS.primary,
  gold: COLORS.accent,
  coral: COLORS.coral,
  none: COLORS.shadow,
};

export function GlassPanel({ children, style, contentStyle, glow = 'none' }: Props) {
  const glowColor = GLOW_COLORS[glow];
  const borderColors: [string, string, string] = glow === 'none'
    ? ['rgba(154,190,219,.72)', 'rgba(70,101,130,.38)', 'rgba(135,171,201,.64)']
    : [`${glowColor}EE`, 'rgba(85,113,139,.38)', `${glowColor}B3`];

  return (
    <View style={[styles.shadow, glow !== 'none' && { shadowColor: glowColor }, style]}>
      <LinearGradient colors={borderColors} end={{ x: 1, y: 1 }} start={{ x: 0, y: 0 }} style={styles.border}>
        <LinearGradient
          colors={['rgba(18,45,69,.94)', 'rgba(5,23,40,.92)']}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={[styles.content, contentStyle]}
        >
          {children}
        </LinearGradient>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 28,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 9 },
    elevation: 12,
  },
  border: {
    borderRadius: 28,
    padding: 1.2,
  },
  content: {
    borderRadius: 27,
    overflow: 'hidden',
  },
});
