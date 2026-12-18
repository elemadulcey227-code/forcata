import { Dumbbell } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef } from 'react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { RoutineIcon } from './icons/RoutineIcon';
import { Button } from './ui/Button';

export interface TrainingPromptModalProps {
  readonly open: boolean;
  readonly onYes: () => void;
  readonly onNo: () => void;
  readonly onClose: () => void;
}

export function TrainingPromptModal({ open, onYes, onNo, onClose }: TrainingPromptModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(open, dialogRef, onClose);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="training-modal"
          className="fixed inset-0 z-[70] overflow-y-auto bg-ink/35 p-4 backdrop-blur-sm sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <div className="flex min-h-full items-center justify-center">
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="training-title"
              tabIndex={-1}
              className="relative w-full max-w-sm overflow-hidden rounded-[1.85rem] border border-white bg-cream p-5 text-center shadow-glow focus:outline-none sm:p-6"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.8 }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-lilac/80 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-12 h-36 w-36 rounded-full bg-blush/80 blur-2xl"
              />

              <div className="relative">
                <div className="mx-auto mb-4 w-fit animate-bob-slow">
                  <RoutineIcon icon="dumbbell" accent="lilac" size="lg" />
                </div>

                <h2
                  id="training-title"
                  className="font-display text-[2rem] font-bold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[2.25rem]"
                >
                  ¿Entrenamos primero?
                </h2>

                <div className="mt-6 flex flex-col gap-2.5">
                  <Button
                    size="md"
                    fullWidth
                    onClick={onYes}
                    data-autofocus
                    data-testid="training-yes"
                  >
                    <Dumbbell aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.2} />
                    Sí, entrenamos primero
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={onNo}
                    data-testid="training-no"
                  >
                    No, directo a la cita
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
