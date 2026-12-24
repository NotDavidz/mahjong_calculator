import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Props = { kind: 'riichi' | 'honba'; width?: number };

/** A scoring stick: one red dot for riichi, eight black ones for honba. */
export const Stick = ({ kind, width = 44 }: Props) => {
  const height = Math.round(width / 5);
  const dot = kind === 'riichi' ? height * 0.6 : height * 0.22;
  const row = (count: number) => (
    <View style={[styles.dots, { gap: dot * 0.8 }]}>
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={{
            width: dot,
            height: dot,
            borderRadius: dot / 2,
            backgroundColor: kind === 'riichi' ? Colors.red : Colors.ink,
          }}
        />
      ))}
    </View>
  );

  return (
    <View style={[styles.stick, { width, height, borderRadius: height * 0.35, gap: dot * 0.8 }]}>
      {kind === 'riichi' ? row(1) : [0, 1].map(line => <View key={line}>{row(4)}</View>)}
    </View>
  );
};

const styles = StyleSheet.create({
  stick: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.stick,
    borderWidth: 1,
    borderColor: Colors.tileEdge,
  },
  dots: { flexDirection: 'row' },
});
