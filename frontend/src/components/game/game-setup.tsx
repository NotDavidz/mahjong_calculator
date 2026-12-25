import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { ModeList } from '@/components/mode-list';
import { Screen, Section } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { CounterRow, SwitchRow } from '@/components/setting-row';
import { Colors, Fonts } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { defaultRules, UMA, windAt, type Game, type Rules } from '@/lib/game';
import { playerCount } from '@/lib/tiles';
import type { GameMode } from '@/types';
import { WindBadge } from '@/components/wind-badge';

const MAX_NAME_LENGTH = 12;
const DAY = 24 * 60 * 60 * 1000;

type Props = {
  /** Rules and names to start from, e.g. those of the last game. */
  initial: Pick<Game, 'rules' | 'names'> | null;
  defaultMode: GameMode;
  onBack: () => void;
  onStart: (game: Game) => void;
};

export const GameSetup = ({ initial, defaultMode, onBack, onStart }: Props) => {
  const lang = useLocale();
  const { t } = lang;
  const [rules, setRules] = useState<Rules>(initial?.rules ?? defaultRules(defaultMode));
  // Always four, so switching modes does not lose the last name.
  const [names, setNames] = useState(() =>
    Array.from({ length: 4 }, (_, i) => initial?.names[i] ?? '')
  );

  const [showRules, setShowRules] = useState(false);

  const players = playerCount(rules.mode);
  const change = (changes: Partial<Rules>) => setRules({ ...rules, ...changes });
  const changeMode = (mode: GameMode) => {
    if (mode === rules.mode) return;
    // Points and uma differ between modes, but the length and house rules carry over.
    const { winds, bust, extraWind } = rules;
    setRules({ ...defaultRules(mode), winds, bust, extraWind });
  };

  const start = () => {
    const now = new Date();
    onStart({
      rules,
      names: names.slice(0, players).map(name => name.trim()),
      // The date where the player is, not in UTC.
      day: Math.floor((now.getTime() - now.getTimezoneOffset() * 60 * 1000) / DAY),
      rounds: [],
      riichi: [],
      dora: [],
      ended: false,
    });
  };

  return (
    <Screen
      {...lang}
      title={t.fullGame}
      backLabel={t.back}
      onBack={onBack}
      footer={<Button label={t.game.start} onPress={start} />}
    >
      <Section>
        <ModeList t={t} value={rules.mode} onChange={changeMode} />
      </Section>

      <Section>
        {names.slice(0, players).map((name, player) => (
          <View key={player} style={styles.nameRow}>
            <WindBadge wind={windAt(player)} size={36} />
            <TextInput
              accessibilityLabel={t.game.player(player + 1)}
              value={name}
              placeholder={t.game.player(player + 1)}
              placeholderTextColor={Colors.inkMuted}
              maxLength={MAX_NAME_LENGTH}
              autoCorrect={false}
              returnKeyType="done"
              onChangeText={text => setNames(names.map((old, i) => (i === player ? text : old)))}
              style={styles.input}
            />
          </View>
        ))}
      </Section>

      <Section>
        <SegmentedControl
          label={t.game.length}
          options={[
            { value: '1', label: t.game.eastOnly },
            { value: '2', label: t.game.eastSouth },
          ]}
          value={String(rules.winds)}
          onChange={value => change({ winds: value === '1' ? 1 : 2 })}
        />
      </Section>

      {showRules ? (
        <Section title={t.game.rules}>
          <CounterRow
            label={t.game.startPoints}
            value={rules.startPoints}
            min={1000}
            step={1000}
            onChange={startPoints =>
              change({ startPoints, targetPoints: Math.max(startPoints, rules.targetPoints) })
            }
          />
          <CounterRow
            label={t.game.targetPoints}
            value={rules.targetPoints}
            min={rules.startPoints}
            step={1000}
            onChange={targetPoints => change({ targetPoints })}
          />
          <SegmentedControl
            label={t.game.uma}
            showLabel
            options={UMA[players].map((bonuses, index) => ({
              value: String(index),
              label: index === 0 ? t.none : umaLabel(bonuses),
            }))}
            value={String(rules.uma)}
            onChange={value => change({ uma: Number(value) })}
          />
          <SwitchRow label={t.game.bust} value={rules.bust} onChange={bust => change({ bust })} />
          <SwitchRow
            label={t.game.extraWind}
            value={rules.extraWind}
            onChange={extraWind => change({ extraWind })}
          />
        </Section>
      ) : (
        <Button
          label={t.game.rules}
          iconAfter="expand"
          variant="secondary"
          onPress={() => setShowRules(true)}
        />
      )}
    </Screen>
  );
};

/** The usual way to write uma: second place's bonus, then first's. */
const umaLabel = (bonuses: number[]) =>
  bonuses.length === 4 ? `${bonuses[1]}-${bonuses[0]}` : String(bonuses[0]);

const styles = StyleSheet.create({
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: {
    flex: 1,
    minWidth: 0,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: Colors.control,
    fontFamily: Fonts.strong,
    fontSize: 17,
    color: Colors.ink,
  },
});
