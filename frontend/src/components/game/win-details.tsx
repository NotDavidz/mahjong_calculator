import type { ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Tile } from '@/components/tile';
import { YakuList } from '@/components/yaku-list';
import { Colors, Fonts, GUTTER, MAX_CONTENT_WIDTH } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import type { WinningHand } from '@/lib/game';
import { meldDisplayTiles } from '@/lib/tiles';

const MAX_TILE = 26;
const GAP = 2;
const PADDING = 12;
/** Sets the winning tile apart from the rest. */
const WIN_GAP = 8;

/** The winner's tiles and yaku, small enough to sit in a list. */
export const WinDetails = ({ hand }: { hand: WinningHand }) => {
  const { t, locale } = useLocale();
  const { width } = useWindowDimensions();
  // The panel sits inside a section, which sits inside the page.
  const available = Math.min(width, MAX_CONTENT_WIDTH) - 2 * (GUTTER * 2 + PADDING) - WIN_GAP;
  const size = Math.min(MAX_TILE, Math.floor(available / hand.hand.length) - GAP);
  const closed = hand.hand.filter((_, i) => i !== hand.winIndex);

  return (
    <View style={styles.details}>
      <View style={styles.felt}>
        <Row size={size} tiles={closed}>
          <View style={styles.winningTile}>
            <Tile name={hand.hand[hand.winIndex]} width={size} />
          </View>
        </Row>
        {(hand.melds.length > 0 || hand.kita > 0) && (
          <View style={styles.melds}>
            {hand.melds.map((meld, index) => (
              <Row key={index} size={size} tiles={meldDisplayTiles(meld)} />
            ))}
            {hand.kita > 0 && <Row size={size} tiles={Array<string>(hand.kita).fill('pei')} />}
          </View>
        )}
        {hand.doraIndicators.length > 0 && (
          <Indicators size={size} label={t.doraIndicators} tiles={hand.doraIndicators} />
        )}
        {hand.uraDoraIndicators.length > 0 && (
          <Indicators size={size} label={t.uraDoraIndicators} tiles={hand.uraDoraIndicators} />
        )}
      </View>
      <YakuList yaku={hand.yaku} t={t} locale={locale} />
    </View>
  );
};

type RowProps = { tiles: string[]; size: number; children?: ReactNode };

const Row = ({ tiles, size, children }: RowProps) => (
  <View style={styles.row}>
    {tiles.map((tile, index) => (
      <Tile key={index} name={tile} width={size} />
    ))}
    {children}
  </View>
);

const Indicators = ({ label, tiles, size }: { label: string; tiles: string[]; size: number }) => (
  <View style={styles.indicators}>
    <Text style={styles.label}>{label}</Text>
    <Row size={size} tiles={tiles} />
  </View>
);

const styles = StyleSheet.create({
  details: { gap: 6 },
  felt: { backgroundColor: Colors.felt, borderRadius: 14, padding: PADDING, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, rowGap: 5 },
  winningTile: {
    marginLeft: WIN_GAP - GAP,
    borderRadius: 4,
    boxShadow: `0 0 0 2px ${Colors.selected}`,
  },
  melds: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  indicators: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  label: { fontFamily: Fonts.body, fontSize: 14, color: Colors.onFeltMuted },
});
