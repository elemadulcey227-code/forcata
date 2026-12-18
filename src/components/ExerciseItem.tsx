import { Check, ChevronDown, Sparkles, Timer } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId } from 'react';
import type { Exercise } from '../domain/catalog';

export interface ExerciseItemProps {
  readonly exercise: Exercise;
  readonly index: number;
  readonly open: boolean;
  readonly done: boolean;
  readonly onToggleOpen: () => void;
  readonly onToggleDone: () => void;
}

export function ExerciseItem({
  exercise,
  index,
  open,
  done,
  onToggleOpen,
  onToggleDone,
}: ExerciseItemProps) {
  const headingId = useId();
  const panelId = useId();

  return (
    <li
      className={`rounded-[1.25rem] border shadow-soft transition-colors duration-300 ${
        done ? 'border-mint-ink/15 bg-mint/35' : 'border-white/90 bg-white/75'
      }`}
    >
      <div className="flex items-start gap-3 p-3.5 sm:p-4">
        <button
          type="button"
          onClick={onToggleDone}
          aria-pressed={done}
          aria-label={
            done
              ? `Marcar ${exercise.name} como pendiente`
              : `Marcar ${exercise.name} como completado`
          }
          className={`focus-ring mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold transition-all duration-200 active:scale-95 ${
            done
              ? 'border-mint-ink bg-mint-ink text-white'
              : 'border-berry/20 bg-white text-berry hover:border-berry/50'
          }`}
        >
          {done ? (
            <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
          ) : (
            <span aria-hidden="true">{index + 1}</span>
          )}
        </button>

        <h3 id={headingId} className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onToggleOpen}
            aria-expanded={open}
            aria-controls={panelId}
            className="focus-ring flex w-full items-start justify-between gap-3 rounded-xl text-left"
          >
            <span className="min-w-0">
              <span
                className={`block font-display text-[1.1rem] font-bold leading-snug tracking-[-0.01em] sm:text-[1.22rem] ${
                  done ? 'text-ink/65' : 'text-ink'
                }`}
              >
                {exercise.name}
              </span>
              <span className="mt-1.5 inline-flex items-center rounded-full bg-blush px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-berry">
                {exercise.setsReps}
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream text-muted transition-transform duration-200 ${
                open ? 'rotate-180' : ''
              }`}
            >
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
          </button>
        </h3>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={headingId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-3.5 pb-4 sm:pl-[3.75rem] sm:pr-4">
              <div className="space-y-2 border-t border-berry/10 pt-3 text-[13px] leading-relaxed">
                <p className="flex items-start gap-2">
                  <Timer
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-berry"
                    strokeWidth={2.2}
                  />
                  <span>
                    <strong className="font-extrabold text-ink">Descanso:</strong>{' '}
                    <span className="text-muted">{exercise.rest}</span>
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Sparkles
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-for"
                    strokeWidth={2.2}
                  />
                  <span>
                    <strong className="font-extrabold text-ink">Técnica:</strong>{' '}
                    <span className="text-muted">{exercise.technique}</span>
                  </span>
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}
