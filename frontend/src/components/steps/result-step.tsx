import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { HandView, MeldsView } from '@/components/hand-view';
import { Screen, Section } from '@/components/screen';
import { Sunburst } from '@/components/sunburst';
import { YakuList } from '@/components/yaku-list';
import { Colors, Fonts, TierColors } from '@/constants/theme';
import type { ScoredHand } from '@/hooks/use-hand-flow';
import type { Locale, Translation } from '@/i18n/translations';
import {
  countYakuman,
  formatPoints,
  getPayments,
  getScoreTier,
  getTierLabel,
} from '@/lib/scoring';

type Props = {
  t: Translation;
  locale: Locale;
  scored: ScoredHand;
  langLabel: string;
  onToggleLang: () => void;
  onBack: () => void;
  onScanAnother: () => void;
};

export const ResultStep = ({
  t,
  locale,
  scored: { tiles, winIndex, context, result },
  langLabel,
  onToggleLang,
  onBack,
  onScanAnother,
}: Props) => {
  const value = { ...result, yakuman: countYakuman(result) };
  const tier = getScoreTier(value);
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
          {tier && <Text style={styles.tier}>{getTierLabel(tier, value, t)}</Text>}
          <View style={styles.total}>
            <Text style={styles.points}>{formatPoints(total)}</Text>
            <Text style={styles.unit}>{t.points}</Text>
          </View>
          {/* Han and fu play no part in a yakuman's value. */}
          {tier !== 'yakuman' && (
            <Text style={styles.hanFu}>
              {result.han} {t.han}, {result.fu} {t.fu}
            </Text>
          )}
          <View style={styles.hand}>
            <HandView hand={tiles.hand} selectedIndex={winIndex} />
            <MeldsView melds={tiles.melds} kita={tiles.kita} />
          </View>
        </View>
      }
      footer={<Button label={t.scanAnother} onPress={onScanAnother} />}
    >
      <View style={styles.payments}>
        {payments.map(({ payer, points }) => (
          <View key={payer} style={styles.payment}>
            <Text style={styles.payer}>{t.payers[payer]}</Text>
            <Text style={styles.paymentPoints}>{formatPoints(points)}</Text>
          </View>
        ))}
      </View>

      <Section title={t.yaku}>
        <YakuList yaku={result.yaku} t={t} locale={locale} />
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
});
