import { ArrowRight } from 'lucide-react';
import type { Routine, RoutineAccent, RoutineId } from '../domain/catalog';
import { RoutineIcon } from './icons/RoutineIcon';

interface RoutineCardProps {
  readonly routine: Routine;
  readonly onSelect: (id: RoutineId) => void;
}

const ACCENT_TEXT: Record<RoutineAccent, string> = {
  lilac: 'text-lilac-ink',
  sky: 'text-sky-ink',
  peach: 'text-peach-ink',
  mint: 'text-mint-ink',
};

export function RoutineCard({ routine, onSelect }: RoutineCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(routine.id)}
      className="focus-ring group flex h-full w-full items-center gap-3.5 rounded-[1.5rem] border border-white/90 bg-white/80 p-4 text-left shadow-soft backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white hover:shadow-card active:translate-y-0 active:scale-[0.99] sm:gap-4 sm:p-5"
    >
      <RoutineIcon icon={routine.icon} accent={routine.accent} size="md" />

      <span className="min-w-0 flex-1">
        <span className="block font-display text-[1.45rem] font-bold leading-none tracking-[-0.02em] text-ink sm:text-[1.6rem]">
          {routine.name}
        </span>
        <span className={`mt-1.5 block text-[13px] font-extrabold ${ACCENT_TEXT[routine.accent]}`}>
          {routine.subtitle}
        </span>
        <span className="mt-1 block text-xs font-semibold text-muted">
          {routine.exercises.length} ejercicios
          {routine.warmup.length > 0 ? ' · calentamiento' : ''}
        </span>
      </span>

      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-muted transition-colors duration-200 group-hover:bg-blush group-hover:text-berry"
      >
        <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
      </span>
    </button>
  );
}
