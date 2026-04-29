import {
  Wrench,
  Zap,
  Hammer,
  Paintbrush,
  Sparkles,
  Wind,
  Flower,
  type LucideIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';

const iconMap: Record<string, LucideIcon> = {
  wrench: Wrench,
  droplet: Wrench,
  zap: Zap,
  hammer: Hammer,
  paintbrush: Paintbrush,
  sparkles: Sparkles,
  wind: Wind,
  flower: Flower,
  brick: Hammer,
};

export function getIconComponent(iconName: string): LucideIcon {
  return iconMap[iconName] || Wrench;
}

type CategoryIconProps = {
  iconName?: string;
} & Omit<ComponentProps<'svg'>, 'ref'>;

export function CategoryIcon({ iconName = 'wrench', ...props }: CategoryIconProps) {
  switch (iconName) {
    case 'zap':
      return <Zap {...props} />;
    case 'hammer':
      return <Hammer {...props} />;
    case 'paintbrush':
      return <Paintbrush {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'wind':
      return <Wind {...props} />;
    case 'flower':
      return <Flower {...props} />;
    case 'brick':
      return <Hammer {...props} />;
    case 'droplet':
      return <Wrench {...props} />;
    default:
      return <Wrench {...props} />;
  }
}
