import type { SvgProps } from 'react-native-svg';

// Lucide icons, see assets/icons/LICENSE.
import Camera from '@/assets/icons/camera.svg';
import Check from '@/assets/icons/check.svg';
import ChevronDown from '@/assets/icons/chevron-down.svg';
import ChevronLeft from '@/assets/icons/chevron-left.svg';
import Delete from '@/assets/icons/delete.svg';
import Ellipsis from '@/assets/icons/ellipsis.svg';
import History from '@/assets/icons/history.svg';
import Minus from '@/assets/icons/minus.svg';
import Plus from '@/assets/icons/plus.svg';
import Share from '@/assets/icons/share-2.svg';
import TriangleAlert from '@/assets/icons/triangle-alert.svg';
import Undo from '@/assets/icons/undo-2.svg';
import Users from '@/assets/icons/users.svg';
import X from '@/assets/icons/x.svg';

const ICONS = {
  camera: Camera,
  back: ChevronLeft,
  delete: Delete,
  undo: Undo,
  minus: Minus,
  plus: Plus,
  warning: TriangleAlert,
  close: X,
  check: Check,
  expand: ChevronDown,
  history: History,
  more: Ellipsis,
  share: Share,
  players: Users,
} satisfies Record<string, React.FC<SvgProps>>;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; color: string; size?: number };

export const Icon = ({ name, color, size = 22 }: Props) => {
  const Svg = ICONS[name];
  return <Svg width={size} height={size} color={color} />;
};
