import { ArrowRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import {
  FOOD_OPTIONS,
  getFoodOption,
  type FoodAccent,
  type FoodId,
} from '../../domain/catalog';
import { FoodArt } from '../icons/FoodArt';
import { Button } from '../ui/Button';
import { screenVariants } from '../ui/motion';

export interface FoodScreenProps {
  readonly selected: FoodId | null;
  readonly onSelect: (id: FoodId) => void;
  readonly onContinue: () => void;
}

const ACCENT_DISC: Record<FoodAccent, string> = {
  peach: 'bg-peach',
  mint: 'bg-mint',
  butter: 'bg-butter',
  sky: 'bg-sky',
  blush: 'bg-blush',
};

export function FoodScreen({ selected, onSelect, onContinue }: FoodScreenProps) {
  const selectedOption = selected ? getFoodOption(selected) : null;

  return (
    <motion.section
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      aria-labelledby="food-title"
      className="w-full max-w-4xl"
    >
      <div className="glass-card rounded-[2.25rem] p-5 sm:p-7 lg:p-8">
        <div className="text-center">
          <h1
            id="food-title"
            className="font-display text-[clamp(2.05rem,4.3vw,2.9rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink"
          >
            ¿Qué vamos a comer?
          </h1>
          <p className="mt-2 text-sm font-medium text-muted sm:text-base">Tú eliges; yo invito.</p>
        </div>

        <div
          role="group"
          aria-label="Opciones de comida"
          className="mt-6 flex flex-wrap justify-center gap-3"
        >
          {FOOD_OPTIONS.map((option) => {
            const isSelected = selected === option.id;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(option.id)}
                className={`focus-ring group relative flex w-[calc(50%_-_0.375rem)] flex-col items-center rounded-[1.5rem] border px-2 py-4 text-center shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-white hover:shadow-card active:translate-y-0 active:scale-[0.98] sm:w-[calc(33.333%_-_0.5rem)] sm:py-5 lg:w-auto lg:flex-1 lg:basis-0 ${
                  isSelected
                    ? '-translate-y-1 border-berry/50 bg-white shadow-card ring-2 ring-cata/25'
                    : 'border-white/90 bg-white/75'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid h-16 w-16 place-items-center rounded-full p-1.5 shadow-soft transition-transform duration-300 group-hover:scale-105 ${ACCENT_DISC[option.accent]}`}
                >
                  <FoodArt id={option.id} className="h-full w-full" />
                </span>

                <span className="mt-3 block font-display text-xl font-bold leading-none tracking-[-0.02em] text-ink sm:text-[1.35rem]">
                  {option.label}
                </span>

                {isSelected ? (
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 24 }}
                    aria-hidden="true"
                    className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-berry text-white shadow-soft"
                  >
                    <Check className="h-3 w-3" strokeWidth={3.2} />
                  </motion.span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex justify-center">
          <Button
            size="md"
            onClick={onContinue}
            disabled={!selected}
            className="w-full sm:w-auto sm:min-w-[14.5rem]"
          >
            {selectedOption ? `Seguir con ${selectedOption.label}` : 'Elige una comida'}
            <ArrowRight aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.3} />
          </Button>
        </div>
      </div>
    </motion.section>
  );
}
