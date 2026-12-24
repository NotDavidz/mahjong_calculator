import type { SvgProps } from 'react-native-svg';

// Lucide icons, see assets/icons/LICENSE.
import Camera from '@/assets/icons/camera.svg';
import ChevronLeft from '@/assets/icons/chevron-left.svg';
import Image from '@/assets/icons/image.svg';
import LayoutGrid from '@/assets/icons/layout-grid.svg';
import Delete from '@/assets/icons/delete.svg';
import Minus from '@/assets/icons/minus.svg';
import Plus from '@/assets/icons/plus.svg';
import TriangleAlert from '@/assets/icons/triangle-alert.svg';
import Undo from '@/assets/icons/undo-2.svg';
import X from '@/assets/icons/x.svg';

const ICONS = {
  camera: Camera,
  back: ChevronLeft,
  delete: Delete,
  undo: Undo,
  photo: Image,
  tiles: LayoutGrid,
  minus: Minus,
  plus: Plus,
  warning: TriangleAlert,
  close: X,
} satisfies Record<string, React.FC<SvgProps>>;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; color: string; size?: number };

export const Icon = ({ name, color, size = 22 }: Props) => {
  const Svg = ICONS[name];
  return <Svg width={size} height={size} color={color} />;
};
