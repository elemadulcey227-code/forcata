import { BicepsFlexed, Dumbbell, Flame, Footprints } from 'lucide-react';
import type { RoutineAccent, RoutineIcon as RoutineIconName } from '../../domain/catalog';

type IconSize = 'sm' | 'md' | 'lg';

interface RoutineIconProps {
  readonly icon: RoutineIconName;
  readonly accent: RoutineAccent;
  readonly size?: IconSize;
  readonly className?: string;
}

const ACCENT_CLASSES: Record<RoutineAccent, string> = {
  lilac: 'bg-lilac text-lilac-ink',
  sky: 'bg-sky text-sky-ink',
  peach: 'bg-peach text-peach-ink',
  mint: 'bg-mint text-mint-ink',
};

const SIZE_CLASSES: Record<IconSize, string> = {
  sm: 'h-10 w-10 rounded-xl [&_svg]:h-[1.15rem] [&_svg]:w-[1.15rem]',
  md: 'h-12 w-12 rounded-[1rem] [&_svg]:h-6 [&_svg]:w-6',
  lg: 'h-14 w-14 rounded-[1.15rem] [&_svg]:h-7 [&_svg]:w-7',
};

const ICONS = {
  dumbbell: Dumbbell,
  biceps: BicepsFlexed,
  footprints: Footprints,
  flame: Flame,
} as const;

export function RoutineIcon({ icon, accent, size = 'md', className = '' }: RoutineIconProps) {
  const Icon = ICONS[icon];
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center ${ACCENT_CLASSES[accent]} ${SIZE_CLASSES[size]} ${className}`}
    >
      <Icon strokeWidth={2.1} />
    </span>
  );
}
