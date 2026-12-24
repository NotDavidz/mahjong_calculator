import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { HandView, MeldsView } from '@/components/hand-view';
import { Screen, Section } from '@/components/screen';
import { Sunburst } from '@/components/sunburst';
import { Colors, Fonts, TierColors } from '@/constants/theme';
import type { Locale, Translation } from '@/i18n/translations';
import { getYakuName } from '@/i18n/yaku';
import { getPayments, getScoreTier, getTierLabel } from '@/lib/scoring';
import type { GameContext, Meld, ScoreResult } from '@/types';

type Props = {
  t: Translation;
  locale: Locale;
  result: ScoreResult;
  hand: string[];
  melds: Meld[];
  winTileIndex: number | null;
  context: GameContext;
  langLabel: string;
  onToggleLang: () => void;
  onBack: () => void;
  onScanAnother: () => void;
};

const formatNumber = (value: number) => value.toLocaleString('en-US');

export const ResultStep = ({
  t,
  locale,
  result,
  hand,
  melds,
  winTileIndex,
  context,
  langLabel,
  onToggleLang,
  onBack,
  onScanAnother,
}: Props) => {
  const tier = getScoreTier(result);
  const { total, payments } = getPayments(result, context);

  return (
    <Screen
      title={t.steps.result}
      step={3}
      backLabel={t.back}
      onBack={onBack}
      langLabel={langLabel}
      onToggleLang={onToggleLang}
      heroColor={TierColors[tier ?? 'normal']}
      hero={
        <View style={styles.hero}>
          {tier && <Sunburst />}
          {tier && <Text style={styles.tier}>{getTierLabel(tier, result.han, t)}</Text>}
          <View style={styles.total}>
            <Text style={styles.points}>{formatNumber(total)}</Text>
            <Text style={styles.unit}>{t.points}</Text>
          </View>
          {/* Han and fu play no part in a yakuman's value. */}
          {tier !== 'yakuman' && (
            <Text style={styles.hanFu}>
              {result.han} {t.han}, {result.fu} {t.fu}
            </Text>
          )}
          <View style={styles.hand}>
            <HandView hand={hand} selectedIndex={winTileIndex} />
            <MeldsView melds={melds} />
          </View>
        </View>
      }
      footer={<Button label={t.scanAnother} onPress={onScanAnother} />}
    >
      <View style={styles.payments}>
        {payments.map(({ payer, points }) => (
          <View key={payer} style={styles.payment}>
            <Text style={styles.payer}>{t.payers[payer]}</Text>
            <Text style={styles.paymentPoints}>{formatNumber(points)}</Text>
          </View>
        ))}
      </View>

      <Section title={t.yaku}>
        <View>
          {result.yaku.map((yaku, index) => (
            <View key={yaku.name} style={[styles.yakuRow, index > 0 && styles.divider]}>
              <Text style={styles.yakuName}>{getYakuName(yaku.name, locale)}</Text>
              <Text style={styles.yakuHan}>
                {yaku.han === 'Yakuman' ? t.tiers.yakuman : `${yaku.han} ${t.han}`}
              </Text>
            </View>
          ))}
        </View>
      </Section>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: 'center' },
  tier: { fontFamily: Fonts.display, fontSize: 34, lineHeight: 38, color: Colors.onFelt, textAlign: 'center' },
  total: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  points: { fontFamily: Fonts.display, fontSize: 84, lineHeight: 90, color: Colors.onFelt },
  unit: { fontFamily: Fonts.strong, fontSize: 18, color: Colors.onFelt },
  hanFu: { fontFamily: Fonts.strong, fontSize: 18, color: Colors.onFelt },
  hand: { gap: 14, marginTop: 26, alignSelf: 'stretch' },
  payments: { flexDirection: 'row', gap: 12 },
  payment: { flex: 1, backgroundColor: Colors.card, borderRadius: 18, padding: 16, gap: 2 },
  payer: { fontFamily: Fonts.body, fontSize: 15, color: Colors.inkMuted },
  paymentPoints: { fontFamily: Fonts.display, fontSize: 34, lineHeight: 38, color: Colors.ink },
  yakuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 11 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  yakuName: { flex: 1, fontFamily: Fonts.body, fontSize: 16, lineHeight: 21, color: Colors.ink },
  yakuHan: { fontFamily: Fonts.strong, fontSize: 16, color: Colors.red },
});
