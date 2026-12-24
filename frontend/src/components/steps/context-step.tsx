import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { DoraRow } from '@/components/dora-row';
import { HandView, MeldsView } from '@/components/hand-view';
import { Notice } from '@/components/notice';
import { Screen, Section } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { CounterRow, SwitchRow } from '@/components/setting-row';
import { SlowHint } from '@/components/slow-hint';
import { TileSheet } from '@/components/tile-sheet';
import { Colors, Fonts } from '@/constants/theme';
import type { Locale, Translation } from '@/i18n/translations';
import { getYakuName } from '@/i18n/yaku';
import { availableOptions } from '@/lib/scoring';
import { playerCount } from '@/lib/tiles';
import type { GameContext, HandTiles, Wind } from '@/types';

const WINDS: { value: Wind; glyph: string }[] = [
  { value: 'east', glyph: '東' },
  { value: 'south', glyph: '南' },
  { value: 'west', glyph: '西' },
  { value: 'north', glyph: '北' },
];

/** What a tracked game already knows about the win. */
export type GameFacts = {
  /** E.g. "East 2, Honba 1" and "Aki, South, Riichi". */
  round: string;
  winner: string;
  hasRiichi: boolean;
};

type Props = {
  game?: GameFacts;
  t: Translation;
  locale: Locale;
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

export const ContextStep = ({
  t,
  locale,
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
  const { isTsumo, seatWind, mode } = context;
  const { canRiichi, hasRiichi, canFirstTurnWin } = availableOptions(context, tiles);

  const yaku = (name: string) => getYakuName(name, locale);
  const windOptions = WINDS.slice(0, playerCount(mode)).map(wind => ({
    ...wind,
    label: t.windNames[wind.value],
  }));

  return (
    <>
      <Screen
        title={t.steps.context}
        step={2}
        backLabel={t.back}
        onBack={onBack}
        langLabel={langLabel}
        onToggleLang={onToggleLang}
        hero={
          <View style={styles.hero}>
            <Text style={styles.prompt}>{t.winningTilePrompt}</Text>
            <HandView hand={hand} selectedIndex={winTileIndex} onPressTile={onSelectWinTile} />
            <MeldsView melds={melds} kita={kita} />
          </View>
        }
        footer={
          <>
            {game?.hasRiichi && !canRiichi && <Notice message={t.game.openRiichi} />}
            {notice && <Notice message={notice} />}
            {loading && <SlowHint message={t.slowServer} />}
            <Button
              label={
                loading
                  ? t.calculating
                  : winTileIndex === null
                    ? t.winningTilePrompt
                    : t.calculateButton
              }
              loading={loading}
              disabled={winTileIndex === null}
              onPress={onCalculate}
            />
          </>
        }
      >
        {game && (
          <Section title={game.round}>
            <Text style={styles.facts}>{game.winner}</Text>
          </Section>
        )}

        {!game && (
          <Section title={t.winType}>
            <SegmentedControl
              label={t.winType}
              options={[
                { value: 'tsumo', label: t.tsumo, hint: t.tsumoHint },
                { value: 'ron', label: t.ron, hint: t.ronHint },
              ]}
              value={isTsumo ? 'tsumo' : 'ron'}
              onChange={value => onChangeContext({ isTsumo: value === 'tsumo' })}
            />
          </Section>
        )}

        {canRiichi && (!game || game.hasRiichi) && (
          <Section title={t.riichi}>
            {game ? (
              <SwitchRow
                label={t.doubleRiichi}
                value={context.riichi === 'double'}
                onChange={isDouble => onChangeContext({ riichi: isDouble ? 'double' : 'riichi' })}
              />
            ) : (
              <SegmentedControl
                label={t.riichi}
                options={[
                  { value: 'none', label: t.none },
                  { value: 'riichi', label: t.riichi },
                  { value: 'double', label: t.doubleRiichi },
                ]}
                value={context.riichi}
                onChange={riichi => onChangeContext({ riichi })}
              />
            )}
            {hasRiichi && (
              <SwitchRow
                label={yaku('Ippatsu')}
                value={context.isIppatsu}
                onChange={isIppatsu => onChangeContext({ isIppatsu })}
              />
            )}
          </Section>
        )}

        {!game && (
          <Section title={t.winds}>
            <SegmentedControl
              label={t.seatWind}
              showLabel
              options={windOptions}
              value={seatWind}
              onChange={wind => onChangeContext({ seatWind: wind })}
            />
            <SegmentedControl
              label={t.roundWind}
              showLabel
              options={windOptions}
              value={context.roundWind}
              onChange={roundWind => onChangeContext({ roundWind })}
            />
          </Section>
        )}

        <Section title={t.dora}>
          <DoraRow
            label={t.doraIndicators}
            removeHint={t.tapToRemove}
            tiles={context.doraIndicators}
            onAdd={() => setPicker('doraIndicators')}
            onChange={doraIndicators => onChangeContext({ doraIndicators })}
          />
          {hasRiichi && (
            <DoraRow
              label={t.uraDoraIndicators}
              removeHint={t.tapToRemove}
              tiles={context.uraDoraIndicators}
              onAdd={() => setPicker('uraDoraIndicators')}
              onChange={uraDoraIndicators => onChangeContext({ uraDoraIndicators })}
            />
          )}
        </Section>

        <Section title={t.extras}>
          {!game && (
            <CounterRow
              label={t.honba}
              value={context.honba}
              onChange={honba => onChangeContext({ honba })}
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
          {canFirstTurnWin && (
            <SwitchRow
              label={yaku(!isTsumo ? 'Renhou' : seatWind === 'east' ? 'Tenhou' : 'Chiihou')}
              value={context.isFirstTurnWin}
              onChange={isFirstTurnWin => onChangeContext({ isFirstTurnWin })}
            />
          )}
        </Section>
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
  hero: { gap: 20 },
  facts: { fontFamily: Fonts.body, fontSize: 16, color: Colors.inkMuted },
  prompt: { fontFamily: Fonts.strong, fontSize: 17, color: Colors.onFelt },
});
