import type { Translation } from '../i18n/translations';
import type { GameContext, Meld, ScoreResult } from '../types';
import { groupBySuit, meldTiles, parseTile, toDoraIndicator } from './tiles.ts';

export const DEFAULT_CONTEXT: GameContext = {
  isTsumo: false,
  riichi: 'none',
  isIppatsu: false,
  isUnderTheSea: false,
  isKanWin: false,
  isFirstTurnWin: false,
  seatWind: 'east',
  roundWind: 'east',
  honba: 0,
  doraIndicators: [],
  uraDoraIndicators: [],
};

/**
 * Which options are possible right now. Used both to show the controls and to
 * build the request, so a choice that has since been hidden is never sent.
 */
export const availableOptions = (context: GameContext, melds: Meld[]) => {
  const canRiichi = !melds.some(meld => meld.is_open);
  return {
    canRiichi,
    hasRiichi: canRiichi && context.riichi !== 'none',
    // Any call, even a closed kan, ends the first turn. A dealer cannot win by renhou.
    canFirstTurnWin: melds.length === 0 && (context.isTsumo || context.seatWind !== 'east'),
  };
};

export const buildScoreRequest = (
  hand: string[],
  winningTile: string,
  melds: Meld[],
  context: GameContext
) => {
  const { hasRiichi, canFirstTurnWin } = availableOptions(context, melds);
  const suits = groupBySuit([...hand, ...melds.flatMap(meldTiles)]);
  const win = parseTile(winningTile);

  return {
    closed_man: suits.man,
    closed_pin: suits.pin,
    closed_sou: suits.sou,
    closed_honors: suits.honors,
    win_tile_value: win.digit,
    win_tile_suit: win.suit,
    is_tsumo: context.isTsumo,
    is_riichi: hasRiichi && context.riichi === 'riichi',
    is_double_riichi: hasRiichi && context.riichi === 'double',
    is_ippatsu: hasRiichi && context.isIppatsu,
    is_under_the_sea: context.isUnderTheSea,
    is_kan_win: context.isKanWin,
    is_first_turn_win: canFirstTurnWin && context.isFirstTurnWin,
    seat_wind: context.seatWind,
    round_wind: context.roundWind,
    honba: context.honba,
    dora_indicators: context.doraIndicators.map(toDoraIndicator),
    ura_dora_indicators: hasRiichi ? context.uraDoraIndicators.map(toDoraIndicator) : [],
    melds: melds.map(({ meld_type, suit, tiles, is_open }) => ({ meld_type, suit, tiles, is_open })),
  };
};

export type ScoreTier = keyof Translation['tiers'];

export const getScoreTier = ({ han, fu, yaku }: ScoreResult): ScoreTier | null => {
  if (yaku.some(y => y.han === 'Yakuman')) return 'yakuman';
  if (han >= 13) return 'countedYakuman';
  if (han >= 11) return 'sanbaiman';
  if (han >= 8) return 'baiman';
  if (han >= 6) return 'haneman';
  if (han === 5 || (han === 4 && fu >= 40) || (han === 3 && fu >= 70)) return 'mangan';
  return null;
};

export const getTierLabel = (tier: ScoreTier, han: number, t: Translation): string => {
  // Each yakuman is worth 13 han, and some yaku are double yakuman on their own.
  const multiple = tier === 'yakuman' ? Math.min(Math.floor(han / 13), 6) : 1;
  return multiple > 1 ? t.yakumanMultiples[multiple - 2] : t.tiers[tier];
};

export type Payment = { payer: keyof Translation['payers']; points: number };

/** Who pays what, and what the winner receives in total. */
export const getPayments = (
  { points, additional_points: additional }: ScoreResult,
  { isTsumo, seatWind }: GameContext
): { total: number; payments: Payment[] } => {
  if (!isTsumo) return { total: points, payments: [{ payer: 'discarder', points }] };
  if (seatWind === 'east') return { total: points * 3, payments: [{ payer: 'everyone', points }] };
  return {
    total: points + additional * 2,
    payments: [
      { payer: 'dealer', points },
      { payer: 'others', points: additional },
    ],
  };
};
