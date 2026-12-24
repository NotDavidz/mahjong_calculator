import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import type { GameMode } from '@/types';
import { Icon } from './icon';

export const MODES: GameMode[] = ['four', 'sanma', 'three'];

type Props = { t: Translation; value: GameMode; onChange: (mode: GameMode) => void };

/** The three ways to play, with what sets each apart. */
export const ModeList = ({ t, value, onChange }: Props) => (
  <View accessibilityRole="radiogroup">
    {MODES.map((mode, index) => {
      const selected = mode === value;
      return (
        <TouchableOpacity
          key={mode}
          accessibilityRole="radio"
          accessibilityLabel={t.modes[mode].name}
          accessibilityState={{ checked: selected }}
          onPress={() => onChange(mode)}
          style={[styles.row, index > 0 && styles.divider]}
        >
          <View style={styles.text}>
            <Text style={styles.name}>{t.modes[mode].name}</Text>
            <Text style={styles.hint}>{t.modes[mode].hint}</Text>
          </View>
          <View style={[styles.mark, selected && styles.markSelected]}>
            {selected && <Icon name="check" color={Colors.onFelt} size={16} />}
          </View>
        </TouchableOpacity>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: Fonts.strong, fontSize: 17, color: Colors.ink },
  hint: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 18, color: Colors.inkMuted },
  mark: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: Colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markSelected: { backgroundColor: Colors.felt, borderColor: Colors.felt },
});
