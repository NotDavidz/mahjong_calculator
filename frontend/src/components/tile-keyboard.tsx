import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import { TILES_BY_SUIT } from '@/lib/tiles';
import type { Suit } from '@/types';
import { Tile } from './tile';

const SUITS = Object.keys(TILES_BY_SUIT) as Suit[];

type Props = {
  t: Translation;
  suit: Suit;
  onChangeSuit: (suit: Suit) => void;
  isDisabled?: (tile: string) => boolean;
  onPress: (tile: string) => void;
};

/** Every tile, one suit at a time, as large keys. */
export const TileKeyboard = ({ t, suit, onChangeSuit, isDisabled, onPress }: Props) => (
  <View style={styles.keyboard}>
    <View style={styles.tabs}>
      {SUITS.map(value => (
        <TouchableOpacity
          key={value}
          accessibilityRole="tab"
          accessibilityState={{ selected: value === suit }}
          onPress={() => onChangeSuit(value)}
          style={[styles.tab, value === suit && styles.activeTab]}
        >
          <Text style={[styles.tabText, value === suit && styles.activeTabText]}>
            {t.suits[value]}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
    <View style={styles.keys}>
      {TILES_BY_SUIT[suit].map(tile => {
        const disabled = isDisabled?.(tile);
        return (
          <TouchableOpacity
            key={tile}
            accessibilityRole="button"
            accessibilityLabel={`${t.addTile} ${tile}`}
            accessibilityState={{ disabled }}
            activeOpacity={0.5}
            disabled={disabled}
            onPress={() => onPress(tile)}
            style={[styles.key, disabled && styles.disabled]}
          >
            <Tile name={tile} width={39} />
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  keyboard: { gap: 8 },
  tabs: { flexDirection: 'row' },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: Colors.line,
  },
  activeTab: { borderBottomColor: Colors.felt },
  tabText: { fontFamily: Fonts.strong, fontSize: 15, color: Colors.inkMuted },
  activeTabText: { color: Colors.felt },
  // Always two rows high, so switching to the honors does not move the layout.
  keys: { flexDirection: 'row', flexWrap: 'wrap', minHeight: 132, rowGap: 8 },
  key: { width: '20%', height: 62, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.25 },
});
