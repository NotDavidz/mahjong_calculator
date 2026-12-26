import { useState, type ReactNode } from 'react';

import type { Translation } from '@/i18n/translations';
import { isInGame, isUsedUp } from '@/lib/tiles';
import type { GameMode, Suit } from '@/types';
import { Button } from './button';
import { Sheet } from './sheet';
import { TileKeyboard } from './tile-keyboard';

type Props = {
  t: Translation;
  title: string;
  mode: GameMode;
  closeLabel: string;
  /** Tiles that are already on the table. */
  used?: string[];
  /** Shown above the tiles to pick from. */
  children?: ReactNode;
  onSelect: (tile: string) => void;
  onClose: () => void;
};

/** A bottom sheet for picking a single tile. */
export const TileSheet = ({
  t,
  title,
  mode,
  closeLabel,
  used = [],
  children,
  onSelect,
  onClose,
}: Props) => {
  const [suit, setSuit] = useState<Suit>('man');

  return (
    <Sheet title={title} onClose={onClose}>
      {children}
      <TileKeyboard
        t={t}
        suit={suit}
        onChangeSuit={setSuit}
        isDisabled={tile => !isInGame(tile, mode) || isUsedUp(tile, used)}
        onPress={onSelect}
      />
      <Button label={closeLabel} variant="secondary" onPress={onClose} />
    </Sheet>
  );
};
