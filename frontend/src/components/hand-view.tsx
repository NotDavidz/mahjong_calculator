import type { ReactNode } from 'react';
import { StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';

import { Colors, GUTTER, MAX_CONTENT_WIDTH } from '@/constants/theme';
import { meldDisplayTiles } from '@/lib/tiles';
import type { Meld } from '@/types';
import { Tile } from './tile';

const GAP = 5;
const PER_ROW = 7;

type HandProps = {
  hand: string[];
  selectedIndex?: number | null;
  /** Outlined places for tiles still to be added. */
  emptySlots?: number;
  onPressTile?: (index: number) => void;
};

/** The concealed tiles, seven to a row. */
export const HandView = ({ hand, selectedIndex, emptySlots = 0, onPressTile }: HandProps) => {
  const { width } = useWindowDimensions();
  const available = Math.min(width, MAX_CONTENT_WIDTH) - GUTTER * 2;
  const tileWidth = Math.min(52, Math.floor((available - GAP * (PER_ROW - 1)) / PER_ROW));

  return (
    <View style={[styles.hand, { maxWidth: (tileWidth + GAP) * PER_ROW }]}>
      {hand.map((tile, index) => (
        <Tile
          key={index}
          name={tile}
          width={tileWidth}
          selected={index === selectedIndex}
          onPress={onPressTile && (() => onPressTile(index))}
        />
      ))}
      {Array.from({ length: Math.max(0, emptySlots) }, (_, index) => (
        <View
          key={`empty-${index}`}
          style={[
            styles.slot,
            { width: tileWidth, height: Math.round(tileWidth * 1.45) },
            index === 0 && styles.nextSlot,
          ]}
        />
      ))}
    </View>
  );
};

type MeldsProps = {
  melds: Meld[];
  selectedIndex?: number | null;
  onPressMeld?: (index: number) => void;
  /** Norths set aside, shown after the melds. */
  kita?: number;
  onPressKita?: () => void;
  /** Placed after the last meld. */
  children?: ReactNode;
};

export const MeldsView = ({
  melds,
  selectedIndex,
  onPressMeld,
  kita = 0,
  onPressKita,
  children,
}: MeldsProps) => (
  <View style={styles.melds}>
    {melds.map((meld, index) => {
      const tiles = meldDisplayTiles(meld);
      return (
        <TouchableOpacity
          key={index}
          accessibilityRole="button"
          accessibilityLabel={tiles.join(' ')}
          accessibilityState={{ selected: index === selectedIndex }}
          disabled={!onPressMeld}
          onPress={() => onPressMeld?.(index)}
          style={[
            styles.meld,
            meld.needs_review && onPressMeld && styles.needsReview,
            index === selectedIndex && styles.selectedMeld,
          ]}
        >
          {tiles.map((tile, i) => (
            <Tile key={i} name={tile} width={32} />
          ))}
        </TouchableOpacity>
      );
    })}
    {kita > 0 && (
      <View style={styles.meld}>
        {Array.from({ length: kita }, (_, index) => (
          <Tile key={index} name="pei" width={32} onPress={onPressKita} />
        ))}
      </View>
    )}
    {children}
  </View>
);

const styles = StyleSheet.create({
  hand: {
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: GAP,
    rowGap: 10,
  },
  slot: { borderRadius: 7, borderWidth: 1.5, borderColor: Colors.feltLine },
  nextSlot: { borderColor: Colors.selected, borderWidth: 2 },
  melds: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  meld: {
    flexDirection: 'row',
    gap: 2,
    padding: 5,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  needsReview: { borderColor: Colors.selected, borderStyle: 'dashed' },
  selectedMeld: { borderColor: Colors.selected, backgroundColor: Colors.feltDark },
});
