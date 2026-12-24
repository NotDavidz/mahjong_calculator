import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { DoraRow } from '@/components/dora-row';
import { LoadingHint } from '@/components/loading-hint';
import { NavigationRow } from '@/components/navigation-row';
import { SegmentedControl } from '@/components/segmented-control';
import { CounterRow, SwitchRow } from '@/components/setting-row';
import { TileIcon } from '@/components/tile-icon';
import { TilePickerModal } from '@/components/tile-picker-modal';
import { Colors } from '@/constants/theme';
import type { Locale, Translation } from '@/i18n/translations';
import { getYakuName } from '@/i18n/yaku';
import { availableOptions } from '@/lib/scoring';
import type { GameContext, Meld, Wind } from '@/types';

const WINDS: Wind[] = ['east', 'south', 'west', 'north'];

type Props = {
  t: Translation;
  locale: Locale;
  loading: boolean;
  hand: string[];
  melds: Meld[];
  winTileIndex: number | null;
  context: GameContext;
  onSelectWinTile: (index: number) => void;
  onChangeContext: (changes: Partial<GameContext>) => void;
  onBack: () => void;
  onCalculate: () => void;
};

export const ContextStep = ({
  t,
  locale,
  loading,
  hand,
  melds,
  winTileIndex,
  context,
  onSelectWinTile,
  onChangeContext,
  onBack,
  onCalculate,
}: Props) => {
  const [picker, setPicker] = useState<'doraIndicators' | 'uraDoraIndicators' | null>(null);
  const { isTsumo, seatWind } = context;
  const { canRiichi, hasRiichi, canFirstTurnWin } = availableOptions(context, melds);

  const yaku = (name: string) => getYakuName(name, locale);
  const windOptions = WINDS.map(value => ({ value, label: t.winds[value] }));

  return (
    <View>
      <Text style={styles.title}>{t.winningTilePrompt}</Text>
      <View style={styles.hand}>
        {hand.map((tile, index) => (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            accessibilityLabel={tile}
            accessibilityState={{ selected: winTileIndex === index }}
            activeOpacity={0.8}
            onPress={() => onSelectWinTile(index)}
            style={[styles.tile, winTileIndex === index && styles.winningTile]}
          >
            <TileIcon name={tile} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <SegmentedControl
          options={[
            { value: 'tsumo', label: t.tsumo },
            { value: 'ron', label: t.ron },
          ]}
          value={isTsumo ? 'tsumo' : 'ron'}
          onChange={value => onChangeContext({ isTsumo: value === 'tsumo' })}
        />

        <View style={styles.settings}>
          <CounterRow
            label={t.honba}
            value={context.honba}
            onChange={honba => onChangeContext({ honba })}
          />
          {canFirstTurnWin && (
            <SwitchRow
              label={yaku(!isTsumo ? 'Renhou' : seatWind === 'east' ? 'Tenhou' : 'Chiihou')}
              value={context.isFirstTurnWin}
              onChange={isFirstTurnWin => onChangeContext({ isFirstTurnWin })}
            />
          )}
          {/* A win cannot be both off a kan and on the last tile. */}
          <SwitchRow
            label={yaku(isTsumo ? 'Rinshan Kaihou' : 'Chankan')}
            value={context.isKanWin}
            onChange={isKanWin =>
              onChangeContext(isKanWin ? { isKanWin, isUnderTheSea: false } : { isKanWin })
            }
          />
          <SwitchRow
            label={yaku(isTsumo ? 'Haitei Raoyue' : 'Houtei Raoyui')}
            value={context.isUnderTheSea}
            onChange={isUnderTheSea =>
              onChangeContext(isUnderTheSea ? { isUnderTheSea, isKanWin: false } : { isUnderTheSea })
            }
          />
        </View>

        {canRiichi && (
          <>
            <Text style={styles.sectionLabel}>{t.riichi}</Text>
            <SegmentedControl
              options={[
                { value: 'none', label: t.none },
                { value: 'riichi', label: t.riichi },
                { value: 'double', label: t.doubleRiichi },
              ]}
              value={context.riichi}
              onChange={riichi => onChangeContext({ riichi })}
            />
          </>
        )}
        {hasRiichi && (
          <SwitchRow
            label={yaku('Ippatsu')}
            value={context.isIppatsu}
            onChange={isIppatsu => onChangeContext({ isIppatsu })}
          />
        )}

        <DoraRow
          label={t.doraIndicators}
          tiles={context.doraIndicators}
          onAdd={() => setPicker('doraIndicators')}
          onChange={doraIndicators => onChangeContext({ doraIndicators })}
        />
        {hasRiichi && (
          <DoraRow
            label={t.uraDoraIndicators}
            tiles={context.uraDoraIndicators}
            onAdd={() => setPicker('uraDoraIndicators')}
            onChange={uraDoraIndicators => onChangeContext({ uraDoraIndicators })}
          />
        )}

        <Text style={styles.sectionLabel}>{t.seatWind}</Text>
        <SegmentedControl
          options={windOptions}
          value={seatWind}
          onChange={wind => onChangeContext({ seatWind: wind })}
        />
        <Text style={styles.sectionLabel}>{t.roundWind}</Text>
        <SegmentedControl
          options={windOptions}
          value={context.roundWind}
          onChange={roundWind => onChangeContext({ roundWind })}
        />
      </View>

      <NavigationRow
        backLabel={t.back}
        nextLabel={loading ? t.calculating : t.calculateButton}
        onBack={onBack}
        onNext={onCalculate}
        disabled={loading}
      />
      {loading && <LoadingHint message={t.slowServer} />}

      {picker && (
        <TilePickerModal
          t={t}
          onClose={() => setPicker(null)}
          onSelect={tile => {
            onChangeContext({ [picker]: [...context[picker], tile] });
            setPicker(null);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  title: { color: Colors.accent, fontSize: 20, fontWeight: '700', marginBottom: 18 },
  hand: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  // The transparent border keeps tiles from shifting when one is selected.
  tile: { margin: 1, borderWidth: 3, borderColor: 'transparent', borderRadius: 8 },
  winningTile: { borderColor: Colors.highlight, transform: [{ translateY: -12 }] },
  card: {
    backgroundColor: Colors.surface,
    padding: 24,
    borderRadius: 20,
    marginTop: 25,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settings: { marginTop: 20 },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 8,
  },
});
