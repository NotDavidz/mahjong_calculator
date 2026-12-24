import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Stick } from '@/components/stick';
import { WindBadge } from '@/components/wind-badge';
import { Colors, Fonts } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import { formatDelta } from '@/lib/describe-game';
import { formatPoints } from '@/lib/scoring';
import type { Wind } from '@/types';

type Props = {
  t: Translation;
  name: string;
  wind: Wind;
  score: number;
  /** Points won or lost since the start of the game. */
  change: number;
  compact: boolean;
  /** Side by side for the wide seats, stacked for the narrow ones. */
  layout: 'wide' | 'tall';
  hasRiichi: boolean;
  canRiichi: boolean;
  onWin: () => void;
  onToggleRiichi: () => void;
};

/** One seat at the table. Tapping the panel records a win; the bar below it is for riichi. */
export const PlayerPanel = ({
  t,
  name,
  wind,
  score,
  change,
  compact,
  layout,
  hasRiichi,
  canRiichi,
  onWin,
  onToggleRiichi,
}: Props) => {
  const wide = layout === 'wide';
  return (
    <View style={[styles.panel, wide && styles.wide, wide && compact && styles.wideCompact, wind === 'east' && styles.dealer]}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={t.game.wins(name)}
        activeOpacity={0.6}
        onPress={onWin}
        style={[styles.main, wide && styles.mainWide]}
      >
        <View style={[styles.identity, !wide && styles.identityTall]}>
          <WindBadge wind={wind} />
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
        </View>
        <View style={[styles.points, wide && styles.pointsWide]}>
          <Text
            style={[
              styles.score,
              wide && (compact ? styles.scoreCompact : styles.scoreWide),
              score < 0 && styles.negative,
            ]}
            numberOfLines={1}
          >
            {formatPoints(score)}
          </Text>
          <Text style={styles.change} numberOfLines={1}>
            ({formatDelta(change)})
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="switch"
        accessibilityLabel={`${t.riichi}: ${name}`}
        aria-checked={hasRiichi}
        aria-disabled={!canRiichi}
        disabled={!canRiichi}
        onPress={onToggleRiichi}
        style={[
          styles.riichi,
          wide && styles.riichiWide,
          wide && compact && styles.riichiCompact,
          hasRiichi && styles.riichiOn,
          !canRiichi && styles.disabled,
        ]}
      >
        {hasRiichi ? (
          <View style={styles.dot} />
        ) : (
          <View style={styles.ghost}>
            <Stick kind="riichi" width={48} />
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    padding: 8,
    gap: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: Colors.feltDark,
  },
  wide: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  wideCompact: { paddingHorizontal: 9 },
  dealer: { borderColor: Colors.red },
  main: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 6 },
  mainWide: { alignItems: 'flex-start', gap: 0 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%' },
  identityTall: { flexDirection: 'column' },
  name: { flexShrink: 1, fontFamily: Fonts.strong, fontSize: 16, color: Colors.onFelt },
  score: { fontFamily: Fonts.display, fontSize: 31, lineHeight: 38, color: Colors.onFelt },
  scoreWide: { fontSize: 42, lineHeight: 48 },
  scoreCompact: { fontSize: 36, lineHeight: 42 },
  points: { alignItems: 'center' },
  pointsWide: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  change: { fontFamily: Fonts.body, fontSize: 14, color: Colors.onFeltMuted },
  negative: { color: '#FF9C8A' },
  // A slot for the riichi stick, which lies in it once declared.
  riichi: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.feltLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riichiWide: { width: 104 },
  riichiCompact: { width: 74 },
  riichiOn: { backgroundColor: Colors.stick, borderColor: Colors.stick },
  ghost: { opacity: 0.45 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.red },
  disabled: { opacity: 0.35 },
});
