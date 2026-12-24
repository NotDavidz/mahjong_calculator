import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Button } from '@/components/button';
import { HandView, MeldsView } from '@/components/hand-view';
import { Icon, type IconName } from '@/components/icon';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { Tile } from '@/components/tile';
import { TileKeyboard } from '@/components/tile-keyboard';
import { Colors, Fonts } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import {
  choiceOf,
  isInGame,
  isUsedUp,
  meldFromTile,
  meldTiles,
  parseTile,
  sortTiles,
  tilesMissing,
} from '@/lib/tiles';
import type { GameMode, HandTiles, Meld, MeldChoice, Suit } from '@/types';

const MAX_MELDS = 4;
const MELD_CHOICES: MeldChoice[] = ['pon', 'chi', 'kan', 'ankan'];

const MAX_KITA = 4;
/** Four sets and a pair, with a kan counted as three. */
const HAND_SIZE = 14;

/** What the keyboard acts on. A null index adds; otherwise that item is replaced. */
type Target = { area: 'hand' | 'melds'; index: number | null };
const ADD_TO_HAND: Target = { area: 'hand', index: null };

type Props = {
  t: Translation;
  mode: GameMode;
  tiles: HandTiles;
  notice: string | null;
  langLabel: string;
  onToggleLang: () => void;
  onChange: (tiles: HandTiles) => void;
  onBack: () => void;
  onNext: () => void;
};

const without = <T,>(items: T[], index: number | null) => items.filter((_, i) => i !== index);

/** Replace the item at `index`, or append if it is null. */
const place = <T,>(items: T[], index: number | null, item: T) =>
  index === null ? [...items, item] : items.map((old, i) => (i === index ? item : old));

export const EditStep = ({
  t,
  notice,
  mode,
  tiles,
  langLabel,
  onToggleLang,
  onChange,
  onBack,
  onNext,
}: Props) => {
  const [target, setTarget] = useState<Target>(ADD_TO_HAND);
  const [suit, setSuit] = useState<Suit>('man');
  const [meldType, setMeldType] = useState<MeldChoice>('pon');
  const [redFiveOptions, setRedFiveOptions] = useState<Meld[] | null>(null);
  const [history, setHistory] = useState<HandTiles[]>([]);

  const { hand, melds, kita } = tiles;
  const isSanma = mode === 'sanma';
  const { area, index } = target;
  const missing = tilesMissing(hand, melds);

  const select = (next: Target) => {
    setTarget(next);
    setRedFiveOptions(null);
  };

  const change = (next: Partial<HandTiles>) => {
    setHistory([...history, tiles]);
    onChange({ ...tiles, ...next });
  };

  const undo = () => {
    onChange(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    select(ADD_TO_HAND);
  };

  const selectTile = (i: number) => {
    if (area === 'hand' && index === i) return select(ADD_TO_HAND);
    setSuit(parseTile(hand[i]).suit);
    select({ area: 'hand', index: i });
  };

  const selectMeld = (i: number) => {
    if (area === 'melds' && index === i) return select(ADD_TO_HAND);
    setSuit(melds[i].suit);
    setMeldType(choiceOf(melds[i]));
    select({ area: 'melds', index: i });
  };

  const placeMeld = (meld: Meld) => {
    change({ melds: place(melds, index, meld) });
    select(ADD_TO_HAND);
  };

  const changeMeldType = (type: MeldChoice) => {
    setMeldType(type);
    setRedFiveOptions(null);
    if (index === null || type === choiceOf(melds[index])) return;
    // Convert the selected meld straight away when its first tile allows it.
    const converted = meldFromTile(type, meldTiles(melds[index])[0]);
    if ('meld' in converted && fits(converted.meld, used)) {
      change({ melds: place(melds, index, converted.meld) });
    }
  };

  const pressKey = (tile: string) => {
    if (area === 'hand') {
      change({ hand: sortTiles(place(hand, index, tile)) });
      select(ADD_TO_HAND);
      return;
    }
    const picked = meldFromTile(meldType, tile);
    if ('meld' in picked) placeMeld(picked.meld);
    else if ('redFiveOptions' in picked) setRedFiveOptions(picked.redFiveOptions);
  };

  const deleteSelected = () => {
    change(area === 'hand' ? { hand: without(hand, index) } : { melds: without(melds, index) });
    select(ADD_TO_HAND);
  };

  // Tiles in use once the selected one has been replaced.
  const used = [
    ...(area === 'hand' ? without(hand, index) : hand),
    ...(area === 'melds' ? without(melds, index) : melds).flatMap(meldTiles),
    ...Array<string>(kita).fill('pei'),
  ];
  const isKeyDisabled = (tile: string) => {
    if (!isInGame(tile, mode)) return true;
    if (area === 'hand') return (index === null && missing <= 0) || isUsedUp(tile, used);
    const picked = meldFromTile(meldType, tile);
    if ('error' in picked) return true;
    // Every tile of the meld has to be available, not only the first.
    const options = 'meld' in picked ? [picked.meld] : picked.redFiveOptions;
    return options.every(meld => !fits(meld, used));
  };

  // With every tile in place there is nothing to type until one is picked to change.
  const showKeyboard = area === 'melds' || index !== null || missing > 0;

  return (
    <Screen
      title={t.steps.edit}
      step={1}
      backLabel={t.back}
      onBack={onBack}
      langLabel={langLabel}
      onToggleLang={onToggleLang}
      hero={
        <View style={styles.hero}>
          {notice && <Notice message={notice} />}
          <HandView
            hand={hand}
            selectedIndex={area === 'hand' ? index : null}
            emptySlots={missing}
            onPressTile={selectTile}
          />
          <MeldsView
            melds={melds}
            selectedIndex={area === 'melds' ? index : null}
            onPressMeld={selectMeld}
            kita={kita}
            onPressKita={() => change({ kita: kita - 1 })}
          >
            {melds.length < MAX_MELDS && (
              <TouchableOpacity
                accessibilityRole="button"
                aria-selected={area === 'melds' && index === null}
                onPress={() =>
                  select(
                    area === 'melds' && index === null
                      ? ADD_TO_HAND
                      : { area: 'melds', index: null }
                  )
                }
                style={[styles.addMeld, area === 'melds' && index === null && styles.addMeldActive]}
              >
                <Icon name="plus" color={Colors.onFelt} size={18} />
                <Text style={styles.addMeldText}>{t.addMeld}</Text>
              </TouchableOpacity>
            )}
            {isSanma && kita < MAX_KITA && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={t.kita}
                disabled={isUsedUp('pei', used)}
                onPress={() => change({ kita: kita + 1 })}
                style={[styles.addMeld, isUsedUp('pei', used) && styles.disabled]}
              >
                <Icon name="plus" color={Colors.onFelt} size={18} />
                <Tile name="pei" width={26} />
              </TouchableOpacity>
            )}
          </MeldsView>
        </View>
      }
      footer={
        <>
          <View style={styles.toolbar}>
            {area === 'hand' && index !== null ? (
              <View style={styles.swap}>
                <Tile name={hand[index]} width={28} />
                <Icon name="next" color={Colors.red} size={20} />
                <View style={styles.swapSlot} />
              </View>
            ) : area === 'hand' && missing > 0 ? (
              <Text
                accessibilityLabel={t.tilesMissing(missing)}
                style={styles.count}
              >
                {HAND_SIZE - missing}
                <Text style={styles.countTotal}> / {HAND_SIZE}</Text>
              </Text>
            ) : (
              <Text style={styles.hint}>
                {area === 'hand'
                  ? missing < 0
                    ? t.tilesExtra(-missing)
                    : t.hints.tapToFix
                  : redFiveOptions
                    ? t.selectRedFiveChi
                    : index === null
                      ? t.hints.newMeld
                      : t.hints.replaceMeld}
              </Text>
            )}
            {(showKeyboard || history.length > 0) && (
              <ToolButton
                label={t.undo}
                icon="undo"
                disabled={history.length === 0}
                onPress={undo}
              />
            )}
            {showKeyboard && (
              <ToolButton
                label={t.delete}
                icon="delete"
                disabled={index === null}
                onPress={deleteSelected}
              />
            )}
          </View>
          {area === 'melds' && (
            <SegmentedControl
              label={t.melds}
              options={MELD_CHOICES.filter(value => !isSanma || value !== 'chi').map(value => ({ value, label: t.meldTypes[value] }))}
              value={meldType}
              onChange={changeMeldType}
            />
          )}
          {redFiveOptions ? (
            <View style={styles.redFiveOptions}>
              {redFiveOptions.map(meld => (
                <TouchableOpacity
                  key={meld.tiles}
                  accessibilityRole="button"
                  accessibilityLabel={meldTiles(meld).join(' ')}
                  disabled={!fits(meld, used)}
                  onPress={() => placeMeld(meld)}
                  style={[styles.redFiveOption, !fits(meld, used) && styles.disabled]}
                >
                  {meldTiles(meld).map(tile => (
                    <Tile key={tile} name={tile} width={30} />
                  ))}
                </TouchableOpacity>
              ))}
            </View>
          ) : showKeyboard ? (
            <TileKeyboard
              t={t}
              suit={suit}
              onChangeSuit={setSuit}
              isDisabled={isKeyDisabled}
              onPress={pressKey}
            />
          ) : null}
          <Button label={t.confirmButton} disabled={missing !== 0} onPress={onNext} />
        </>
      }
    />
  );
};

/** Whether enough copies of every tile in the meld are left. */
const fits = (meld: Meld, used: string[]) => {
  const all = [...used];
  return meldTiles(meld).every(tile => {
    if (isUsedUp(tile, all)) return false;
    all.push(tile);
    return true;
  });
};

type ToolButtonProps = { label: string; icon: IconName; disabled: boolean; onPress: () => void };

const ToolButton = ({ label, icon, disabled, onPress }: ToolButtonProps) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityLabel={label}
    aria-disabled={disabled}
    disabled={disabled}
    onPress={onPress}
    style={[styles.tool, disabled && styles.disabled]}
  >
    <Icon name={icon} color={Colors.ink} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  hero: { gap: 18, paddingTop: 6 },
  addMeld: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.feltLine,
  },
  addMeldActive: { borderColor: Colors.selected, backgroundColor: Colors.feltDark },
  addMeldText: { fontFamily: Fonts.strong, fontSize: 15, color: Colors.onFelt },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hint: { flex: 1, fontFamily: Fonts.body, fontSize: 15, lineHeight: 19, color: Colors.inkMuted },
  count: { flex: 1, fontFamily: Fonts.display, fontSize: 26, color: Colors.ink },
  countTotal: { color: Colors.inkMuted },
  swap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  swapSlot: {
    width: 28,
    height: 40,
    borderRadius: 5,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.inkMuted,
  },
  tool: {
    width: 48,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.control,
  },
  disabled: { opacity: 0.3 },
  // The same height as the keyboard it stands in for.
  redFiveOptions: { flexDirection: 'row', gap: 8, minHeight: 176, alignItems: 'center' },
  redFiveOption: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 20,
    borderRadius: 14,
    backgroundColor: Colors.felt,
  },
});
