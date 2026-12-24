import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen, Section } from '@/components/screen';
import { Sunburst } from '@/components/sunburst';
import { WinDetails } from '@/components/win-details';
import { WindBadge } from '@/components/wind-badge';
import { Colors, Fonts, TierColors } from '@/constants/theme';
import type { ScoredHand } from '@/hooks/use-hand-flow';
import type { Translation } from '@/i18n/translations';
import {
  availableOptions,
  countYakuman,
  formatPoints,
  getPayments,
  getScoreTier,
  getTierLabel,
} from '@/lib/scoring';

type Props = {
  t: Translation;
  scored: ScoredHand;
  langLabel: string;
  onToggleLang: () => void;
  onBack: () => void;
  onNewHand: () => void;
};

export const ResultStep = ({
  t,
  scored: { tiles, winIndex, context, result },
  langLabel,
  onToggleLang,
  onBack,
  onNewHand,
}: Props) => {
  const value = { ...result, yakuman: countYakuman(result) };
  const tier = getScoreTier(value);
  const { total, payments } = getPayments(result, context);

  const facts = [
    context.isTsumo ? t.tsumo : t.ron,
    // Han and fu play no part in a yakuman's value.
    ...(tier === 'yakuman' ? [] : [`${result.han} ${t.han}`, `${result.fu} ${t.fu}`]),
  ];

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
          <Text accessibilityLabel={`${formatPoints(total)} ${t.points}`} style={styles.points}>
            {formatPoints(total)}
          </Text>
          <Text style={styles.facts}>{facts.join(', ')}</Text>
          {payments.length > 0 && (
            <View style={styles.payments}>
              {payments.map(({ wind, points }) => (
                <View
                  key={wind}
                  accessible
                  accessibilityLabel={`${t.windNames[wind]} -${formatPoints(points)}`}
                  style={styles.payment}
                >
                  <WindBadge wind={wind} size={28} />
                  <Text style={styles.paymentPoints}>-{formatPoints(points)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      }
      footer={<Button label={t.newHand} onPress={onNewHand} />}
    >
      <Section>
        <WinDetails
          hand={{
            ...tiles,
            winIndex,
            yaku: result.yaku,
            doraIndicators: context.doraIndicators,
            uraDoraIndicators: availableOptions(context, tiles).hasRiichi
              ? context.uraDoraIndicators
              : [],
          }}
        />
      </Section>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: 'center' },
  tier: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 38,
    color: Colors.onFelt,
    textAlign: 'center',
  },
  points: { fontFamily: Fonts.display, fontSize: 92, lineHeight: 98, color: Colors.onFelt },
  facts: { fontFamily: Fonts.strong, fontSize: 19, color: Colors.onFelt },
  payments: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 20 },
  payment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
    paddingLeft: 7,
    paddingRight: 12,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  paymentPoints: { fontFamily: Fonts.display, fontSize: 23, lineHeight: 28, color: Colors.onFelt },
});
