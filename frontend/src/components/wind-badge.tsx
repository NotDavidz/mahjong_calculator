import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import type { Wind } from '@/types';

export const WIND_GLYPHS: Record<Wind, string> = { east: '東', south: '南', west: '西', north: '北' };

/** A seat wind. East, the dealer, stands out in red. */
export const WindBadge = ({ wind, size = 30 }: { wind: Wind; size?: number }) => (
  <View
    style={[
      styles.badge,
      { width: size, height: size, borderRadius: size * 0.28 },
      wind === 'east' && styles.dealer,
    ]}
  >
    <Text
      style={[
        styles.glyph,
        { fontSize: size * 0.62, lineHeight: size * 0.86 },
        wind === 'east' && styles.dealerGlyph,
      ]}
    >
      {WIND_GLYPHS[wind]}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  badge: { backgroundColor: '#F1ECDD', alignItems: 'center', justifyContent: 'center' },
  // The edge keeps it visible on the red of a yakuman.
  dealer: { backgroundColor: Colors.red, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.55)' },
  glyph: { fontFamily: Fonts.strong, color: Colors.ink },
  dealerGlyph: { color: Colors.onFelt },
});
