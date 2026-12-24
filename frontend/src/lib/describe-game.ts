import type { Translation } from '@/i18n/translations';
import { windAt, type Game, type HandValue, type Round, type Table } from './game';
import { getScoreTier, getTierLabel } from './scoring';

export const playerName = ({ names }: Pick<Game, 'names'>, player: number, t: Translation) =>
  names[player] || t.game.player(player + 1);

/** E.g. "East 2". */
export const roundLabel = ({ wind, dealer }: Table, t: Translation) =>
  t.game.round(t.windNames[windAt(wind)], dealer + 1);

/** E.g. "East 2, Honba 1". */
export const roundLabelWithHonba = (table: Table, t: Translation) =>
  table.honba > 0
    ? t.game.withHonba(roundLabel(table, t), table.honba)
    : roundLabel(table, t);

/** E.g. "Mangan" or "3 Han, 40 Fu". */
export const valueLabel = (value: HandValue, t: Translation) => {
  const tier = getScoreTier(value);
  return tier ? getTierLabel(tier, value, t) : `${value.han} ${t.han}, ${value.fu} ${t.fu}`;
};

/** E.g. "Aki, ron from Ben". */
export const describeRound = (round: Round, game: Pick<Game, 'names'>, t: Translation): string => {
  const names = (players: number[]) => players.map(p => playerName(game, p, t)).join(', ');
  switch (round.type) {
    case 'win': {
      const winners = names(round.wins.map(win => win.player));
      return round.from === null
        ? t.game.tsumoBy(winners)
        : t.game.ronBy(winners, names([round.from]));
    }
    case 'draw':
      return round.nagashi.length ? t.game.nagashiBy(names(round.nagashi)) : t.game.drawResult;
    case 'abort':
      return t.game.abortResult;
    case 'penalty':
      return t.game.penaltyFor(names([round.player]));
    case 'adjust':
      return t.game.adjusted;
  }
};

/** E.g. "+1,300", "-700" or "0". */
export const formatDelta = (delta: number) =>
  `${delta > 0 ? '+' : ''}${delta.toLocaleString('en-US')}`;
