import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import type { Locale, Translation } from '@/i18n/translations';
import { getYakuName } from '@/i18n/yaku';
import type { ScoredYaku } from '@/types';

type Props = { yaku: ScoredYaku[]; t: Translation; locale: Locale };

export const YakuList = ({ yaku, t, locale }: Props) => (
  <View>
    {yaku.map(({ name, han }, index) => (
      <View key={name} style={[styles.row, index > 0 && styles.divider]}>
        <Text style={styles.name}>{getYakuName(name, locale)}</Text>
        <Text style={styles.han}>
          {han === 'Yakuman' ? t.tiers.yakuman : `${han} ${t.han}`}
        </Text>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  name: { flex: 1, fontFamily: Fonts.body, fontSize: 16, lineHeight: 21, color: Colors.ink },
  han: { fontFamily: Fonts.strong, fontSize: 16, color: Colors.red },
});
