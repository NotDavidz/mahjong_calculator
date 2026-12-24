import type { SvgProps } from 'react-native-svg';

// Lucide icons, see assets/icons/LICENSE.
import Armchair from '@/assets/icons/armchair.svg';
import ArrowRight from '@/assets/icons/arrow-right.svg';
import BookOpen from '@/assets/icons/book-open.svg';
import Calculator from '@/assets/icons/calculator.svg';
import Camera from '@/assets/icons/camera.svg';
import Check from '@/assets/icons/check.svg';
import ChevronDown from '@/assets/icons/chevron-down.svg';
import ChevronLeft from '@/assets/icons/chevron-left.svg';
import Delete from '@/assets/icons/delete.svg';
import Ellipsis from '@/assets/icons/ellipsis.svg';
import Flag from '@/assets/icons/flag.svg';
import History from '@/assets/icons/history.svg';
import Image from '@/assets/icons/image.svg';
import LayoutGrid from '@/assets/icons/layout-grid.svg';
import Minus from '@/assets/icons/minus.svg';
import Pencil from '@/assets/icons/pencil.svg';
import Plus from '@/assets/icons/plus.svg';
import RotateCcw from '@/assets/icons/rotate-ccw.svg';
import Share from '@/assets/icons/share-2.svg';
import TriangleAlert from '@/assets/icons/triangle-alert.svg';
import Trophy from '@/assets/icons/trophy.svg';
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
  next: ArrowRight,
  photo: Image,
  tiles: LayoutGrid,
  value: Calculator,
  rules: BookOpen,
  edit: Pencil,
  end: Flag,
  game: Trophy,
  seat: Armchair,
  turn: RotateCcw,
} satisfies Record<string, React.FC<SvgProps>>;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; color: string; size?: number };

export const Icon = ({ name, color, size = 22 }: Props) => {
  const Svg = ICONS[name];
  return <Svg width={size} height={size} color={color} />;
};
