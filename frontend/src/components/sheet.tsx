import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, GUTTER, MAX_CONTENT_WIDTH } from '@/constants/theme';

type Props = {
  /** Words, or a picture that says the same. */
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

/** A panel that slides up from the bottom. Tapping outside closes it. */
export const Sheet = ({ title, onClose, children }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.scrim} onPress={onClose} aria-hidden />
        <View style={styles.sheet}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 12 }]}
          >
            {typeof title === 'string' ? <Text style={styles.title}>{title}</Text> : title}
            {children}
          </ScrollView>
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
    maxHeight: '92%',
    backgroundColor: Colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  content: { paddingHorizontal: GUTTER, paddingTop: 20, gap: 14 },
  title: { fontFamily: Fonts.display, fontSize: 24, lineHeight: 28, color: Colors.ink },
});
