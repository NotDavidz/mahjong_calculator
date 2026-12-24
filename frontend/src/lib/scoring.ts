import type { Translation } from '../i18n/translations';
import type { GameContext, HandTiles, ScoreResult, Wind } from '../types';
import { WINDS, type HandValue } from './game.ts';
import { groupBySuit, meldTiles, parseTile, playerCount, toDoraIndicator } from './tiles.ts';

export const DEFAULT_CONTEXT: GameContext = {
  mode: 'four',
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
export const availableOptions = (context: GameContext, { melds, kita }: HandTiles) => {
  const canRiichi = !melds.some(meld => meld.is_open);
  return {
    canRiichi,
    hasRiichi: canRiichi && context.riichi !== 'none',
    // Any call, even a closed kan or a kita, ends the first turn. A dealer cannot win by renhou.
    canFirstTurnWin: melds.length === 0 && kita === 0 && (context.isTsumo || context.seatWind !== 'east'),
  };
};

export const buildScoreRequest = (
  tiles: HandTiles,
  winningTile: string,
  context: GameContext
) => {
  const { hasRiichi, canFirstTurnWin } = availableOptions(context, tiles);
  const { hand, melds, kita } = tiles;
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
    players: playerCount(context.mode),
    full_tile_set: context.mode !== 'sanma',
    kita: context.mode === 'sanma' ? kita : 0,
  };
};

export const formatPoints = (points: number) => points.toLocaleString('en-US');

/** How many yakuman a hand is worth. The backend counts each as 13 han. */
export const countYakuman = ({ han, yaku }: Pick<ScoreResult, 'han' | 'yaku'>): number =>
  yaku.some(y => y.han === 'Yakuman') ? Math.min(Math.floor(han / 13), 6) : 0;

export type ScoreTier = keyof Translation['tiers'];

export const getScoreTier = ({ han, fu, yakuman }: HandValue): ScoreTier | null => {
  if (yakuman > 0) return 'yakuman';
  if (han >= 13) return 'countedYakuman';
  if (han >= 11) return 'sanbaiman';
  if (han >= 8) return 'baiman';
  if (han >= 6) return 'haneman';
  if (han === 5 || (han === 4 && fu >= 40) || (han === 3 && fu >= 70)) return 'mangan';
  return null;
};

export const getTierLabel = (tier: ScoreTier, { yakuman }: HandValue, t: Translation): string =>
  yakuman > 1 ? t.yakumanMultiples[yakuman - 2] : t.tiers[tier];

export type Payment = { wind: Wind; points: number };

/** What the winner receives, and for a tsumo what each of the others pays. */
export const getPayments = (
  { points, additional_points: additional }: ScoreResult,
  { mode, isTsumo, seatWind }: GameContext
): { total: number; payments: Payment[] } => {
  if (!isTsumo) return { total: points, payments: [] };
  const payments = WINDS.slice(0, playerCount(mode))
    .filter(wind => wind !== seatWind)
    // The dealer pays the larger share, or everyone does if the dealer won.
    .map(wind => ({ wind, points: seatWind === 'east' || wind === 'east' ? points : additional }));
  return { total: payments.reduce((sum, payment) => sum + payment.points, 0), payments };
};
