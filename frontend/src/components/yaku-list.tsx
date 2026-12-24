import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import type { Locale, Translation } from '@/i18n/translations';
import { getYakuName } from '@/i18n/yaku';
import type { ScoredYaku } from '@/types';

type Props = { yaku: ScoredYaku[]; t: Translation; locale: Locale };

/** The yaku of a hand and the han for each. */
export const YakuList = ({ yaku, t, locale }: Props) => (
  <View>
    {yaku.map(({ name, han }, index) => {
      const isYakuman = han === 'Yakuman';
      return (
        <View key={name} style={[styles.row, index > 0 && styles.divider]}>
          <Text style={styles.name}>{getYakuName(name, locale)}</Text>
          <Text
            accessibilityLabel={isYakuman ? undefined : `${han} ${t.han}`}
            style={[styles.han, isYakuman && styles.yakuman]}
          >
            {isYakuman ? t.tiers.yakuman : han}
          </Text>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
  },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  name: { flex: 1, fontFamily: Fonts.body, fontSize: 17, lineHeight: 22, color: Colors.ink },
  han: { fontFamily: Fonts.display, fontSize: 23, lineHeight: 26, color: Colors.red },
  yakuman: { fontFamily: Fonts.strong, fontSize: 16 },
});
