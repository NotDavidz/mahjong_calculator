import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import { possibleFu, winDeltas, type HandValue } from '@/lib/game';
import { formatPoints } from '@/lib/scoring';
import { Section } from './screen';
import { SegmentedControl } from './segmented-control';

const HAN = [1, 2, 3, 4];
const FU = [20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 110];
const LIMITS = [
  { tier: 'mangan', han: '5', value: 5 },
  { tier: 'haneman', han: '6-7', value: 6 },
  { tier: 'baiman', han: '8-10', value: 8 },
  { tier: 'sanbaiman', han: '11-12', value: 11 },
  { tier: 'yakuman', han: '13+', value: 13 },
] as const;

const FOUR_PLAYERS = { scores: [0, 0, 0, 0], wind: 0, dealer: 0, honba: 0, sticks: 0 };

/** What a win pays, from the same code that scores a full game. */
export const ScoreTable = ({ t }: { t: Translation }) => {
  const [winner, setWinner] = useState<'dealer' | 'other'>('other');
  const [win, setWin] = useState<'ron' | 'tsumo'>('ron');
  const isTsumo = win === 'tsumo';

  const points = (han: number, fu: number) => {
    const value: HandValue = { han, fu, yakuman: 0 };
    const player = winner === 'dealer' ? 0 : 1;
    const paid = winDeltas(value, player, isTsumo ? null : 2, FOUR_PLAYERS, 0).map(d => -d);
    if (!isTsumo) return formatPoints(paid[2]);
    // A non-dealer's tsumo is written as "from others / from the dealer".
    return player === 0 ? formatPoints(paid[1]) : `${formatPoints(paid[2])}/${formatPoints(paid[0])}`;
  };

  return (
    <Section title={t.guide.scoreTable}>
      <SegmentedControl
        label={t.guide.winner}
        options={[
          { value: 'other', label: t.guide.nonDealer },
          { value: 'dealer', label: t.game.dealer },
        ]}
        value={winner}
        onChange={setWinner}
      />
      <SegmentedControl
        label={t.winType}
        options={[
          { value: 'ron', label: t.ron },
          { value: 'tsumo', label: t.tsumo },
        ]}
        value={win}
        onChange={setWin}
      />
      <Text style={styles.hint}>
        {!isTsumo
          ? t.guide.paysRon
          : winner === 'dealer'
            ? t.guide.paysDealerTsumo
            : t.guide.paysTsumo}
      </Text>

      <View>
        <View style={styles.row}>
          <Text style={[styles.head, styles.fu]}>{t.fu}</Text>
          {HAN.map(han => (
            <Text key={han} style={[styles.head, styles.cell]}>
              {han} {t.han}
            </Text>
          ))}
        </View>
        {FU.filter(fu => HAN.some(han => possibleFu(han, isTsumo).includes(fu))).map(fu => (
          <View key={fu} style={[styles.row, styles.divider]}>
            <Text style={[styles.head, styles.fu]}>{fu}</Text>
            {HAN.map(han => (
              <Text key={han} style={[styles.cell, styles.points]}>
                {/* One above the other, because two amounts do not fit side by side. */}
                {possibleFu(han, isTsumo).includes(fu) ? points(han, fu).replace('/', '\n') : '-'}
              </Text>
            ))}
          </View>
        ))}
      </View>

      <View>
        {LIMITS.map(({ tier, han, value }, index) => (
          <View key={tier} style={[styles.row, index > 0 && styles.divider]}>
            <Text style={styles.limit}>{t.tiers[tier]}</Text>
            <Text style={styles.limitHan}>
              {han} {t.han}
            </Text>
            <Text style={styles.limitPoints}>{points(value, 30)}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.hint}>{t.guide.limitNote}</Text>
    </Section>
  );
};

const styles = StyleSheet.create({
  hint: { fontFamily: Fonts.body, fontSize: 15, lineHeight: 20, color: Colors.inkMuted },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 38 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  head: { fontFamily: Fonts.body, fontSize: 14, color: Colors.inkMuted },
  fu: { width: 34 },
  cell: { flex: 1, fontFamily: Fonts.strong, fontSize: 15, color: Colors.ink, textAlign: 'right' },
  points: { lineHeight: 19, paddingVertical: 6 },
  limit: { flex: 1, fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  limitHan: { width: 84, fontFamily: Fonts.body, fontSize: 15, color: Colors.inkMuted },
  limitPoints: {
    minWidth: 112,
    fontFamily: Fonts.strong,
    fontSize: 16,
    color: Colors.ink,
    textAlign: 'right',
  },
});
