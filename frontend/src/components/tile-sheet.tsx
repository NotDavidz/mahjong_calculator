import { useState } from 'react';

import type { Translation } from '@/i18n/translations';
import { isInGame } from '@/lib/tiles';
import type { GameMode, Suit } from '@/types';
import { Button } from './button';
import { Sheet } from './sheet';
import { TileKeyboard } from './tile-keyboard';

type Props = {
  t: Translation;
  title: string;
  mode: GameMode;
  closeLabel: string;
  onSelect: (tile: string) => void;
  onClose: () => void;
};

/** A bottom sheet for picking a single tile. */
export const TileSheet = ({ t, title, mode, closeLabel, onSelect, onClose }: Props) => {
  const [suit, setSuit] = useState<Suit>('man');

  return (
    <Sheet title={title} onClose={onClose}>
      <TileKeyboard
        t={t}
        suit={suit}
        onChangeSuit={setSuit}
        isDisabled={tile => !isInGame(tile, mode)}
        onPress={onSelect}
      />
      <Button label={closeLabel} variant="secondary" onPress={onClose} />
    </Sheet>
  );
};
