import { Heart, Sparkles } from 'lucide-react';

export function Logo() {
  return (
    <span
      aria-label="ForCata"
      className="relative inline-flex select-none items-baseline font-display text-[1.55rem] font-bold leading-none tracking-[-0.04em] sm:text-[1.75rem]"
    >
      <span className="text-for">For</span>
      <span className="text-cata">Cata</span>
      <Heart
        aria-hidden="true"
        className="ml-1 h-2.5 w-2.5 animate-pulse-soft self-start text-cata"
        fill="currentColor"
        strokeWidth={0}
      />
    </span>
  );
}

export function BrandFooterMark() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-cata" />
      <span>ForCata · Hecho con cariño para Cata</span>
    </span>
  );
}
