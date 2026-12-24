import { StyleSheet, Text, View } from 'react-native';

import { NavigationRow } from '@/components/navigation-row';
import { Colors, TierColors } from '@/constants/theme';
import type { Locale, Translation } from '@/i18n/translations';
import { getYakuName } from '@/i18n/yaku';
import { formatPoints, getScoreTier, getTierLabel } from '@/lib/scoring';
import type { GameContext, ScoreResult } from '@/types';

type Props = {
  t: Translation;
  locale: Locale;
  result: ScoreResult;
  context: GameContext;
  onBack: () => void;
  onScanAnother: () => void;
};

export const ResultStep = ({ t, locale, result, context, onBack, onScanAnother }: Props) => {
  const tier = getScoreTier(result);
  const color = TierColors[tier ?? 'normal'];

  return (
    <View>
      <View style={styles.hero}>
        {tier && (
          <View style={[styles.badge, { backgroundColor: color }]}>
            <Text style={styles.badgeText}>{getTierLabel(tier, result.han, t)}</Text>
          </View>
        )}
        <Text style={[styles.points, { color }]}>{formatPoints(result, context, t)}</Text>
        {/* Han and fu play no part in a yakuman's value. */}
        {tier !== 'yakuman' && (
          <Text style={[styles.hanFu, { color }]}>
            {result.han} {t.han} {result.fu} {t.fu}
          </Text>
        )}
      </View>

      <View style={styles.card}>
        {result.yaku.map(yaku => (
          <View key={yaku.name} style={styles.row}>
            <Text style={styles.yaku}>{getYakuName(yaku.name, locale)}</Text>
            <Text style={styles.han}>
              {yaku.han === 'Yakuman' ? t.tiers.yakuman : `${yaku.han} ${t.han}`}
            </Text>
          </View>
        ))}
      </View>

      <NavigationRow
        backLabel={t.back}
        nextLabel={t.scanAnother}
        onBack={onBack}
        onNext={onScanAnother}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginVertical: 20 },
  badge: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, marginBottom: 10 },
  badgeText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  points: { fontSize: 42, fontWeight: '900', letterSpacing: -1, textAlign: 'center' },
  hanFu: { fontSize: 20, fontWeight: '700', marginTop: 5 },
  card: {
    backgroundColor: Colors.surface,
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  yaku: { flexShrink: 1, color: Colors.textSoft, fontSize: 16, fontWeight: '500' },
  han: { color: Colors.highlight, fontSize: 16, fontWeight: '700' },
});
