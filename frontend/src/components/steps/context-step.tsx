import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ChoiceChips } from '@/components/choice-chips';
import { DoraRow } from '@/components/dora-row';
import { HandView, MeldsView } from '@/components/hand-view';
import { Notice } from '@/components/notice';
import { Screen, Section } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { CounterRow, SettingRow } from '@/components/setting-row';
import { SlowHint } from '@/components/slow-hint';
import { TileSheet } from '@/components/tile-sheet';
import { WIND_GLYPHS } from '@/components/wind-badge';
import type { Translation } from '@/i18n/translations';
import { WINDS } from '@/lib/game';
import { availableOptions } from '@/lib/scoring';
import { playerCount } from '@/lib/tiles';
import type { GameContext, HandTiles } from '@/types';

/** What a tracked game already knows, beyond what is in the context. */
export type GameFacts = {
  hasRiichi: boolean;
  /** The dora indicators were set at the table, so there is no need to ask. */
  hasDora: boolean;
};

type Props = {
  game?: GameFacts;
  t: Translation;
  loading: boolean;
  notice: string | null;
  tiles: HandTiles;
  winTileIndex: number | null;
  context: GameContext;
  langLabel: string;
  onToggleLang: () => void;
  onSelectWinTile: (index: number) => void;
  onChangeContext: (changes: Partial<GameContext>) => void;
  onBack: () => void;
  onCalculate: () => void;
};

type RiichiChip = 'riichi' | 'double' | 'ippatsu';
type SpecialChip = 'isKanWin' | 'isUnderTheSea' | 'isFirstTurnWin';

export const ContextStep = ({
  t,
  game,
  loading,
  notice,
  tiles,
  winTileIndex,
  context,
  langLabel,
  onToggleLang,
  onSelectWinTile,
  onChangeContext,
  onBack,
  onCalculate,
}: Props) => {
  const [picker, setPicker] = useState<'doraIndicators' | 'uraDoraIndicators' | null>(null);
  const { hand, melds, kita } = tiles;
  const { isTsumo, mode, riichi } = context;
  const { canRiichi, hasRiichi, canFirstTurnWin } = availableOptions(context, tiles);

  const windOptions = WINDS.slice(0, playerCount(mode)).map(value => ({
    value,
    label: t.windNames[value],
    glyph: WIND_GLYPHS[value],
  }));

  const pressRiichi = (chip: RiichiChip) => {
    if (chip === 'ippatsu') return onChangeContext({ isIppatsu: !context.isIppatsu });
    // Pressing the chosen one again takes it back, but not what was declared at the table.
    onChangeContext({ riichi: chip !== riichi ? chip : game ? 'riichi' : 'none' });
  };

  const pressSpecial = (chip: SpecialChip) => {
    const isOn = !context[chip];
    onChangeContext({
      [chip]: isOn,
      // A win cannot be both off a kan and on the last tile.
      ...(isOn && chip === 'isKanWin' && { isUnderTheSea: false }),
      ...(isOn && chip === 'isUnderTheSea' && { isKanWin: false }),
    });
  };

  return (
    <>
      <Screen
        title={t.winningTilePrompt}
        step={2}
        backLabel={t.back}
        onBack={onBack}
        langLabel={langLabel}
        onToggleLang={onToggleLang}
        hero={
          <View style={styles.hero}>
            <HandView hand={hand} selectedIndex={winTileIndex} onPressTile={onSelectWinTile} />
            {(melds.length > 0 || kita > 0) && <MeldsView melds={melds} kita={kita} />}
          </View>
        }
        footer={
          <>
            {game?.hasRiichi && !canRiichi && <Notice message={t.game.openRiichi} />}
            {notice && <Notice message={notice} />}
            {loading && <SlowHint message={t.slowServer} />}
            <Button
              label={loading ? t.calculating : t.calculateButton}
              loading={loading}
              disabled={winTileIndex === null}
              onPress={onCalculate}
            />
          </>
        }
      >
        <Section>
          {!game && (
            <SegmentedControl
              label={t.winType}
              options={[
                { value: 'ron', label: t.ron },
                { value: 'tsumo', label: t.tsumo },
              ]}
              value={isTsumo ? 'tsumo' : 'ron'}
              onChange={value => onChangeContext({ isTsumo: value === 'tsumo' })}
            />
          )}
          {canRiichi && (!game || game.hasRiichi) && (
            <ChoiceChips<RiichiChip>
              label={t.riichi}
              hideLabel
              options={[
                { value: 'riichi', label: t.riichi, locked: game && riichi === 'riichi' },
                { value: 'double', label: t.doubleRiichi },
                { value: 'ippatsu', label: t.ippatsu, locked: !hasRiichi },
              ]}
              isSelected={chip =>
                chip === 'ippatsu' ? hasRiichi && context.isIppatsu : chip === riichi
              }
              onPress={pressRiichi}
            />
          )}
          <ChoiceChips<SpecialChip>
            label={t.extras}
            hideLabel
            options={[
              { value: 'isKanWin', label: isTsumo ? t.afterKan : t.robbedKan },
              { value: 'isUnderTheSea', label: isTsumo ? t.lastTile : t.lastDiscard },
              ...(canFirstTurnWin
                ? [{ value: 'isFirstTurnWin' as const, label: t.firstTurn }]
                : []),
            ]}
            isSelected={chip => context[chip]}
            onPress={pressSpecial}
          />
        </Section>

        {(!game?.hasDora || hasRiichi) && (
          <Section>
            {!game && (
              <>
                <SettingRow label={t.seatWind}>
                  <View style={styles.winds}>
                    <SegmentedControl
                      label={t.seatWind}
                      options={windOptions}
                      value={context.seatWind}
                      onChange={seatWind => onChangeContext({ seatWind })}
                    />
                  </View>
                </SettingRow>
                <SettingRow label={t.roundWind}>
                  <View style={styles.winds}>
                    <SegmentedControl
                      label={t.roundWind}
                      options={windOptions}
                      value={context.roundWind}
                      onChange={roundWind => onChangeContext({ roundWind })}
                    />
                  </View>
                </SettingRow>
              </>
            )}
            {!game?.hasDora && (
              <DoraRow
                label={t.doraIndicators}
                removeHint={t.tapToRemove}
                tiles={context.doraIndicators}
                onAdd={() => setPicker('doraIndicators')}
                onChange={doraIndicators => onChangeContext({ doraIndicators })}
              />
            )}
            {hasRiichi && (
              <DoraRow
                label={t.uraDoraIndicators}
                removeHint={t.tapToRemove}
                tiles={context.uraDoraIndicators}
                onAdd={() => setPicker('uraDoraIndicators')}
                onChange={uraDoraIndicators => onChangeContext({ uraDoraIndicators })}
              />
            )}
            {!game && (
              <CounterRow
                label={t.honba}
                value={context.honba}
                onChange={honba => onChangeContext({ honba })}
              />
            )}
          </Section>
        )}
      </Screen>

      {picker && (
        <TileSheet
          t={t}
          title={t[picker]}
          mode={mode}
          closeLabel={t.cancel}
          onSelect={tile => {
            onChangeContext({ [picker]: [...context[picker], tile] });
            setPicker(null);
          }}
          onClose={() => setPicker(null)}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  // Leaves room for the winning tile to lift.
  hero: { gap: 14, paddingTop: 6 },
  winds: { width: 212 },
});
