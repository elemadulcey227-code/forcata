import { Heart, HeartCrack } from 'lucide-react';

interface IconProps {
  readonly className?: string;
}

export function HeartIcon({ className }: IconProps) {
  return <Heart aria-hidden="true" className={className} fill="currentColor" strokeWidth={1.5} />;
}

export function BrokenHeartIcon({ className }: IconProps) {
  return <HeartCrack aria-hidden="true" className={className} strokeWidth={2.2} />;
}
