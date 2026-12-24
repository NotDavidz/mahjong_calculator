import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Colors, GUTTER, MAX_CONTENT_WIDTH } from '@/constants/theme';
import { meldDisplayTiles } from '@/lib/tiles';
import type { Meld } from '@/types';
import { Tile } from './tile';

const MAX_TILE = 26;
const GAP = 2;
const PADDING = 12;
/** Sets the winning tile apart from the rest. */
const WIN_GAP = 8;

type RowProps = { tiles: string[]; size?: number; children?: ReactNode };

export const TileRow = ({ tiles, size = MAX_TILE, children }: RowProps) => (
  <View style={styles.row}>
    {tiles.map((tile, index) => (
      <Tile key={index} name={tile} width={size} />
    ))}
    {children}
  </View>
);

type Props = {
  /** The concealed tiles, including the winning one. */
  hand: string[];
  winIndex: number;
  melds: Meld[];
  kita?: number;
  /** Shown below the tiles. */
  children?: ReactNode;
};

/** A winning hand on a small piece of felt, sized to fit on one line inside a section. */
export const SmallHand = ({ hand, winIndex, melds, kita = 0, children }: Props) => {
  const { width } = useWindowDimensions();
  // The felt sits inside a section, which sits inside the page.
  const available = Math.min(width, MAX_CONTENT_WIDTH) - 2 * (GUTTER * 2 + PADDING) - WIN_GAP;
  const size = Math.min(MAX_TILE, Math.floor(available / hand.length) - GAP);

  return (
    <View style={styles.felt}>
      <TileRow size={size} tiles={hand.filter((_, i) => i !== winIndex)}>
        <View style={styles.winningTile}>
          <Tile name={hand[winIndex]} width={size} />
        </View>
      </TileRow>
      {(melds.length > 0 || kita > 0) && (
        <View style={styles.melds}>
          {melds.map((meld, index) => (
            <TileRow key={index} size={size} tiles={meldDisplayTiles(meld)} />
          ))}
          {kita > 0 && <TileRow size={size} tiles={Array<string>(kita).fill('pei')} />}
        </View>
      )}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  felt: { backgroundColor: Colors.felt, borderRadius: 14, padding: PADDING, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, rowGap: 5 },
  winningTile: {
    marginLeft: WIN_GAP - GAP,
    borderRadius: 4,
    boxShadow: `0 0 0 2px ${Colors.selected}`,
  },
  melds: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
