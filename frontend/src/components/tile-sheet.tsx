import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, GUTTER, MAX_CONTENT_WIDTH } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import type { Suit } from '@/types';
import { Button } from './button';
import { TileKeyboard } from './tile-keyboard';

type Props = {
  t: Translation;
  title: string;
  closeLabel: string;
  onSelect: (tile: string) => void;
  onClose: () => void;
};

/** A bottom sheet for picking a single tile. */
export const TileSheet = ({ t, title, closeLabel, onSelect, onClose }: Props) => {
  const insets = useSafeAreaInsets();
  const [suit, setSuit] = useState<Suit>('man');

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.scrim} onPress={onClose} aria-hidden />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
          <Text style={styles.title}>{title}</Text>
          <TileKeyboard t={t} suit={suit} onChangeSuit={setSuit} onPress={onSelect} />
          <Button label={closeLabel} variant="secondary" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: Colors.overlay },
  sheet: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    backgroundColor: Colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: GUTTER,
    paddingTop: 20,
    gap: 14,
  },
  title: { fontFamily: Fonts.display, fontSize: 24, color: Colors.ink },
});
