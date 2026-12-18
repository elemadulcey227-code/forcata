import { ArrowLeft, ArrowRight, Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { Routine, RoutineAccent } from '../../domain/catalog';
import { ExerciseItem } from '../ExerciseItem';
import { RoutineIcon } from '../icons/RoutineIcon';
import { Button } from '../ui/Button';
import { screenVariants } from '../ui/motion';

export interface RoutineScreenProps {
  readonly routine: Routine;
  readonly onBack: () => void;
  readonly onComplete: () => void;
}

const ACCENT_TEXT: Record<RoutineAccent, string> = {
  lilac: 'text-lilac-ink',
  sky: 'text-sky-ink',
  peach: 'text-peach-ink',
  mint: 'text-mint-ink',
};

export function RoutineScreen({ routine, onBack, onComplete }: RoutineScreenProps) {
  const [openId, setOpenId] = useState<string | null>(routine.exercises[0]?.id ?? null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());

  const total = routine.exercises.length;
  const doneCount = routine.exercises.filter((item) => completedIds.has(item.id)).length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const toggleDone = (id: string) => {
    setCompletedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <motion.section
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      aria-labelledby="routine-title"
      className="w-full max-w-6xl"
    >
      <div className="glass-card rounded-[2.25rem] p-5 sm:p-7 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
          <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="-ml-2.5 px-3 text-[13px]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
              Volver a las rutinas
            </Button>

            <div className="mt-3 flex items-center gap-3">
              <RoutineIcon icon={routine.icon} accent={routine.accent} size="md" />
              <div className="min-w-0">
                <h1
                  id="routine-title"
                  className="font-display text-[clamp(2rem,3vw,2.3rem)] font-bold leading-[1.02] tracking-[-0.03em] text-ink"
                >
                  {routine.name}
                </h1>
                <p className={`mt-0.5 text-sm font-extrabold ${ACCENT_TEXT[routine.accent]}`}>
                  {routine.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[11px] font-extrabold text-muted shadow-soft">
                {total} ejercicios
              </span>
              {routine.warmup.length > 0 ? (
                <span className="inline-flex items-center rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[11px] font-extrabold text-muted shadow-soft">
                  Calentamiento
                </span>
              ) : null}
            </div>

            {total > 0 ? (
              <div className="mt-5">
                <div className="flex items-center justify-between gap-3 text-xs font-extrabold text-ink">
                  <span>
                    {doneCount} de {total} completados
                  </span>
                  <span className="text-muted">{percent}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Ejercicios completados"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={doneCount}
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-blush"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-mint-ink to-mint-ink/75 transition-[width] duration-500 ease-out"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            ) : null}
          </aside>

          <div className="min-w-0">
            {routine.warmup.length > 0 ? (
              <section
                aria-labelledby="warmup-title"
                className="rounded-[1.35rem] border border-butter-ink/10 bg-butter/65 p-3.5 sm:p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/80 text-butter-ink">
                    <Flame aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.3} />
                  </span>
                  <h2 id="warmup-title" className="font-display text-lg font-bold text-ink">
                    Calentamiento
                  </h2>
                </div>
                <ul className="mt-2 space-y-1.5 pl-0.5">
                  {routine.warmup.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[13px] font-semibold leading-snug text-ink/80"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-butter-ink"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div className={`flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-1 ${routine.warmup.length > 0 ? 'mt-5' : ''}`}>
              <h2 className="font-display text-[1.4rem] font-bold leading-none text-ink">
                Ejercicios
              </h2>
              <p className="text-[11px] font-semibold text-muted">Toca para ver la técnica.</p>
            </div>

            <ol aria-label="Ejercicios de la rutina" className="mt-2.5 space-y-2.5">
              {routine.exercises.map((exercise, index) => (
                <ExerciseItem
                  key={exercise.id}
                  exercise={exercise}
                  index={index}
                  open={openId === exercise.id}
                  done={completedIds.has(exercise.id)}
                  onToggleOpen={() =>
                    setOpenId((previous) => (previous === exercise.id ? null : exercise.id))
                  }
                  onToggleDone={() => toggleDone(exercise.id)}
                />
              ))}
            </ol>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse sm:items-center sm:justify-between">
              <Button
                size="md"
                onClick={onComplete}
                fullWidth
                className="sm:w-auto sm:min-w-[11.5rem]"
              >
                Confirmar plan
                <ArrowRight aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.3} />
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={onBack}
                fullWidth
                className="sm:w-auto"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
                Elegir otra rutina
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
