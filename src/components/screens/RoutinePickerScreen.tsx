import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { routineCatalog, type RoutineId } from '../../domain/catalog';
import { RoutineCard } from '../RoutineCard';
import { screenVariants } from '../ui/motion';

export interface RoutinePickerScreenProps {
  readonly onChoose: (id: RoutineId) => void;
  readonly onBack: () => void;
}

export function RoutinePickerScreen({ onChoose, onBack }: RoutinePickerScreenProps) {
  return (
    <motion.section
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      aria-labelledby="routine-picker-title"
      className="w-full max-w-4xl"
    >
      <div className="mb-3 flex">
        <button
          type="button"
          onClick={onBack}
          className="focus-ring inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold text-muted transition-colors hover:bg-white/70 hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
          Volver
        </button>
      </div>

      <div className="mx-auto max-w-2xl text-center">
        <h1
          id="routine-picker-title"
          className="font-display text-[clamp(2.1rem,4.4vw,3rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink"
        >
          ¿Qué vamos a entrenar?
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          Elige una rutina; yo me adapto.
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {routineCatalog.all().map((routine) => (
          <RoutineCard key={routine.id} routine={routine} onSelect={onChoose} />
        ))}
      </div>
    </motion.section>
  );
}
