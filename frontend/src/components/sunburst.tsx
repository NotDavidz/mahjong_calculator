import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const RAYS = 16;

const point = (angle: number) => `${Math.cos(angle) * 100} ${Math.sin(angle) * 100}`;

const RAY_PATH = Array.from({ length: RAYS }, (_, i) => {
  const start = (i / RAYS) * Math.PI * 2;
  return `M0 0L${point(start)}L${point(start + Math.PI / RAYS)}Z`;
}).join('');

/** Faint rays behind a big score. */
export const Sunburst = () => (
  <View style={styles.container}>
    <Svg width={1400} height={1400} viewBox="-100 -100 200 200">
      <Path d={RAY_PATH} fill="#FFFFFF" fillOpacity={0.08} />
    </Svg>
  </View>
);

const styles = StyleSheet.create({
  container: { position: 'absolute', top: -610, left: '50%', marginLeft: -700, pointerEvents: 'none' },
});
