import { StyleSheet, Text, View } from 'react-native';

import { SmallHand, TileRow } from '@/components/small-hand';
import { YakuList } from '@/components/yaku-list';
import { Colors, Fonts } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import type { WinningHand } from '@/lib/game';

/** The winner's tiles and yaku, small enough to sit in a list. */
export const WinDetails = ({ hand }: { hand: WinningHand }) => {
  const { t, locale } = useLocale();

  return (
    <View style={styles.details}>
      <SmallHand {...hand}>
        {hand.doraIndicators.length > 0 && (
          <Indicators label={t.doraIndicators} tiles={hand.doraIndicators} />
        )}
        {hand.uraDoraIndicators.length > 0 && (
          <Indicators label={t.uraDoraIndicators} tiles={hand.uraDoraIndicators} />
        )}
      </SmallHand>
      <YakuList yaku={hand.yaku} t={t} locale={locale} />
    </View>
  );
};

const Indicators = ({ label, tiles }: { label: string; tiles: string[] }) => (
  <View style={styles.indicators}>
    <Text style={styles.label}>{label}</Text>
    <TileRow tiles={tiles} size={22} />
  </View>
);

const styles = StyleSheet.create({
  details: { gap: 6 },
  indicators: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  label: { fontFamily: Fonts.body, fontSize: 14, color: Colors.onFeltMuted },
});
