import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../ui/Button';
import { screenVariants } from '../ui/motion';

export interface ConfirmScreenProps {
  readonly onContinue: () => void;
}

export function ConfirmScreen({ onContinue }: ConfirmScreenProps) {
  return (
    <motion.section
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      aria-labelledby="confirm-title"
      className="w-full max-w-4xl"
    >
      <div className="glass-card grid items-center gap-6 rounded-[2.25rem] p-6 text-center sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-8 md:p-10 md:text-left">
        <motion.div
          className="relative mx-auto h-28 w-28 sm:h-32 sm:w-32 md:mx-0"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="absolute inset-0 rotate-[-6deg] rounded-[1.85rem] bg-gradient-to-br from-blush via-white to-lilac shadow-glow sm:rounded-[2.1rem]" />
          <div className="absolute inset-1.5 rounded-[1.55rem] border border-white/80 sm:rounded-[1.8rem]" />
          <span
            role="img"
            aria-label="Emoji llorando"
            className="absolute inset-0 flex items-center justify-center text-[3.8rem] drop-shadow-sm sm:text-[4.4rem]"
          >
            😭
          </span>
          <Sparkles
            aria-hidden="true"
            className="absolute -right-2 top-0 h-5 w-5 animate-pulse-soft text-cata"
            strokeWidth={1.8}
          />
          <Sparkles
            aria-hidden="true"
            className="absolute -left-2.5 bottom-2 h-3.5 w-3.5 animate-pulse-soft text-for"
            strokeWidth={1.8}
          />
        </motion.div>

        <div className="flex min-w-0 flex-col items-center md:items-start">
          <h1
            id="confirm-title"
            className="font-display text-[clamp(2.15rem,4.6vw,3.35rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink"
          >
            ¿De verdad dijiste que sí?
          </h1>

          <div className="mt-6 flex w-full justify-center md:mt-7">
            <Button
              size="md"
              onClick={onContinue}
              className="w-full sm:w-auto sm:min-w-[11.5rem]"
            >
              Obvio sí
              <Sparkles aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" strokeWidth={2} />
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
