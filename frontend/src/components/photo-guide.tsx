import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';

const Tiles = ({ count }: { count: number }) => (
  <View style={styles.tiles}>
    {Array.from({ length: count }, (_, index) => (
      <View key={index} style={styles.tile} />
    ))}
  </View>
);

/** How to lay out the tiles for a photo: the hand in one row, and the melds below it. */
export const PhotoGuide = ({ t }: { t: Translation }) => (
  <View style={styles.guide}>
    <View style={styles.photo}>
      <Tiles count={8} />
      <View style={styles.melds}>
        <Tiles count={3} />
        <Tiles count={3} />
      </View>
    </View>
    <View style={styles.labels}>
      <Text style={styles.label}>{t.concealedHand}</Text>
      <Text style={styles.label}>{t.melds}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  guide: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 8 },
  photo: {
    gap: 8,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: Colors.feltLine,
  },
  tiles: { flexDirection: 'row', gap: 2 },
  tile: { width: 9, height: 13, borderRadius: 2, backgroundColor: Colors.onFeltMuted },
  melds: { flexDirection: 'row', gap: 7 },
  labels: { justifyContent: 'space-around', paddingVertical: 4 },
  label: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 18, color: Colors.onFeltMuted },
});
