import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { LangButton } from '@/components/screen';
import { Stick } from '@/components/stick';
import { Tile } from '@/components/tile';
import { Colors, Fonts, MAX_CONTENT_WIDTH } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { playerName, roundLabel } from '@/lib/describe-game';
import { RIICHI_STICK, seatWind, type Game, type Table } from '@/lib/game';
import type { Seats } from '@/lib/seats';
import { PlayerPanel } from './player-panel';

/** Below this height, the panels turned sideways need smaller text. */
const SMALL_SCREEN = 740;
/** Which way the bottom, right, top and left seats face. */
const ANGLES = [0, -90, 180, 90];

type Props = {
  game: Game;
  table: Table;
  seats: Seats;
  /** Turn each panel towards its player, for a phone lying on the table. */
  facePlayers: boolean;
  /** Set when the dealer may choose to end the game now. */
  stopHint: string | null;
  notice: string | null;
  onBack: () => void;
  onWin: (player: number) => void;
  onToggleRiichi: (player: number) => void;
  onDraw: () => void;
  onOpenLog: () => void;
  onShare: () => void;
  onUndo: (() => void) | null;
  onMore: () => void;
  onEnd: () => void;
  onSeats: () => void;
  onDora: () => void;
};

/** The table seen from above. Play runs counterclockwise. */
export const GameTable = ({
  game,
  table,
  seats,
  facePlayers,
  stopHint,
  notice,
  onBack,
  onWin,
  onToggleRiichi,
  onDraw,
  onOpenLog,
  onShare,
  onUndo,
  onMore,
  onEnd,
  onSeats,
  onDora,
}: Props) => {
  const { t, locale, langLabel, onToggleLang } = useLocale();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const seat = (side: number) => {
    const player = seats[side];
    if (player === null) return <EmptySeat label={t.game.seats} onPress={onSeats} />;
    const hasRiichi = game.riichi.includes(player);
    // The stick is on the table as soon as it is declared.
    const score = table.scores[player] - (hasRiichi ? RIICHI_STICK : 0);
    return (
      <Turned key={player} angle={facePlayers ? ANGLES[side] : 0}>
        <PlayerPanel
          t={t}
          name={playerName(game, player, t)}
          wind={seatWind(player, table)}
          score={score}
          change={score - game.rules.startPoints}
          compact={height < SMALL_SCREEN}
          layout={facePlayers || side % 2 === 0 ? 'wide' : 'tall'}
          hasRiichi={hasRiichi}
          canRiichi={hasRiichi || score >= RIICHI_STICK}
          onWin={() => onWin(player)}
          onToggleRiichi={() => onToggleRiichi(player)}
        />
      </Turned>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t.back}
          onPress={onBack}
          style={styles.back}
        >
          <Icon name="back" color={Colors.onFelt} size={26} />
        </TouchableOpacity>
        <Text style={styles.tip} numberOfLines={1}>
          {notice ?? t.game.tapWinner}
        </Text>
        <LangButton label={langLabel} onPress={onToggleLang} />
      </View>

      <View style={styles.table}>
        <View style={seats[2] === null ? styles.emptyEnd : styles.end}>{seat(2)}</View>
        <View style={styles.middle}>
          <View style={seats[3] === null ? styles.emptySide : styles.side}>{seat(3)}</View>
          <View style={styles.center}>
            <Text style={[styles.round, locale === 'zh' && styles.roundZh]} numberOfLines={1}>{roundLabel(table, t)}</Text>
            <View style={styles.counters}>
              <Counter stick="honba" label={t.honba} value={table.honba} />
              <Counter stick="riichi" label={t.riichi} value={table.sticks + game.riichi.length} />
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={[t.doraIndicators, ...game.dora].join(' ')}
              onPress={onDora}
              style={styles.dora}
            >
              <View style={styles.doraTiles}>
                {game.dora.length > 0 ? (
                  game.dora.map((tile, index) => (
                    <Tile key={index} name={tile} width={game.dora.length > 2 ? 24 : 34} />
                  ))
                ) : (
                  <View style={styles.noDora}>
                    <Icon name="plus" color={Colors.onFeltMuted} size={18} />
                  </View>
                )}
              </View>
              <Text style={styles.doraLabel}>
                {game.dora.length > 1 ? t.doraIndicators : t.doraIndicator}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={seats[1] === null ? styles.emptySide : styles.side}>{seat(1)}</View>
        </View>
        <View style={seats[0] === null ? styles.emptyEnd : styles.end}>{seat(0)}</View>
      </View>

      {stopHint && (
        <View style={styles.stop}>
          <Text style={styles.stopText}>{stopHint}</Text>
          <Button label={t.game.end} variant="quiet" onPress={onEnd} />
        </View>
      )}

      <View style={styles.toolbar}>
        <Button label={t.game.draw} variant="outline" onPress={onDraw} style={styles.draw} />
        <Tool icon="history" label={t.game.log} onPress={onOpenLog} />
        <Tool icon="share" label={t.game.share} onPress={onShare} />
        <Tool icon="undo" label={t.undo} onPress={onUndo} />
        <Tool icon="more" label={t.game.more} onPress={onMore} />
      </View>
    </View>
  );
};

/** The side of the table where nobody sits. */
const EmptySeat = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={styles.empty}
  >
    <Icon name="seat" color={Colors.onFeltMuted} />
  </TouchableOpacity>
);

/** Rotates its content by a multiple of 90 degrees and still fills the space. */
const Turned = ({ angle, children }: { angle: number; children: ReactNode }) => {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  if (angle === 0) return children;
  const sideways = angle % 180 !== 0;
  return (
    <View
      style={styles.turned}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize({ width: layout.width, height: layout.height })
      }
    >
      {size && (
        <View
          style={{
            // Taken out of the layout, or a sideways panel would stretch its own seat.
            position: 'absolute',
            width: sideways ? size.height : size.width,
            height: sideways ? size.width : size.height,
            left: sideways ? (size.width - size.height) / 2 : 0,
            top: sideways ? (size.height - size.width) / 2 : 0,
            transform: [{ rotate: `${angle}deg` }],
          }}
        >
          {children}
        </View>
      )}
    </View>
  );
};

type CounterProps = { stick: 'honba' | 'riichi'; label: string; value: number };

const Counter = ({ stick, label, value }: CounterProps) => (
  <View style={styles.counter} accessible accessibilityLabel={`${label} ${value}`}>
    <Stick kind={stick} />
    <Text style={[styles.counterValue, value === 0 && styles.zero]}>{value}</Text>
  </View>
);

type ToolProps = { icon: IconName; label: string; onPress: (() => void) | null };

const Tool = ({ icon, label, onPress }: ToolProps) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityLabel={label}
    aria-disabled={!onPress}
    disabled={!onPress}
    onPress={onPress ?? undefined}
    style={[styles.tool, !onPress && styles.disabled]}
  >
    <Icon name={icon} color={Colors.onFelt} size={24} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 12,
    gap: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { width: 52, height: 44, justifyContent: 'center' },
  tip: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.onFeltMuted,
    textAlign: 'center',
  },
  table: { flex: 1, maxHeight: 680, gap: 10 },
  end: { flex: 1, minHeight: 96, maxHeight: 132 },
  middle: { flex: 2.4, flexDirection: 'row', gap: 10 },
  side: { flex: 1, minWidth: 0 },
  // Narrow, to leave the room to the players.
  emptyEnd: { height: 48 },
  emptySide: { width: 48 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.feltLine,
  },
  turned: { flex: 1 },
  center: { flex: 1.05, alignItems: 'center', justifyContent: 'center', gap: 14 },
  round: {
    fontFamily: Fonts.display,
    fontSize: 40,
    lineHeight: 46,
    color: Colors.onFelt,
    textAlign: 'center',
  },
  // Chinese characters are much wider than condensed Latin letters.
  roundZh: { fontSize: 31 },
  counters: { gap: 6 },
  counter: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  counterValue: { fontFamily: Fonts.display, fontSize: 28, lineHeight: 32, color: Colors.selected },
  zero: { color: Colors.onFeltMuted },
  dora: { alignItems: 'center', gap: 4, minHeight: 48 },
  doraTiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
    // Three to a row at the smaller size.
    maxWidth: 88,
  },
  noDora: {
    width: 28,
    height: 38,
    borderRadius: 6,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.onFeltMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doraLabel: {
    fontFamily: Fonts.strong,
    fontSize: 13,
    color: Colors.onFeltMuted,
    textAlign: 'center',
  },
  stop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stopText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 19,
    color: Colors.onFelt,
  },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  draw: { flex: 1, marginRight: 6 },
  tool: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.3 },
});
