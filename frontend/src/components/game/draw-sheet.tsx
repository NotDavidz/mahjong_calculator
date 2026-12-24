import { useState } from 'react';

import { Button } from '@/components/button';
import { Sheet } from '@/components/sheet';
import { useLocale } from '@/i18n/locale';
import { playerName } from '@/lib/describe-game';
import type { Game, Round } from '@/lib/game';
import { ChoiceChips } from './choice-chips';

type Props = { game: Game; onDone: (round: Round) => void; onClose: () => void };

const toggle = (players: number[], player: number) =>
  players.includes(player) ? players.filter(p => p !== player) : [...players, player].sort();

export const DrawSheet = ({ game, onDone, onClose }: Props) => {
  const { t } = useLocale();
  const { riichi } = game;
  // Anyone in riichi has to be tenpai.
  const [tenpai, setTenpai] = useState(riichi);
  const [nagashi, setNagashi] = useState<number[]>([]);

  const players = game.names.map((_, player) => ({
    value: player,
    label: playerName(game, player, t),
  }));

  return (
    <Sheet title={t.game.drawTitle} onClose={onClose}>
      <ChoiceChips
        label={t.game.tenpai}
        options={players.map(option => ({ ...option, locked: riichi.includes(option.value) }))}
        isSelected={player => tenpai.includes(player)}
        onPress={player => setTenpai(toggle(tenpai, player))}
      />
      <ChoiceChips
        label={t.game.nagashi}
        hint={t.game.nagashiHint}
        options={players}
        isSelected={player => nagashi.includes(player)}
        onPress={player => setNagashi(toggle(nagashi, player))}
      />
      <Button
        label={t.confirmButton}
        onPress={() => onDone({ type: 'draw', riichi, tenpai, nagashi })}
      />
      <Button
        label={t.game.abort}
        variant="secondary"
        onPress={() => onDone({ type: 'abort', riichi })}
      />
    </Sheet>
  );
};
