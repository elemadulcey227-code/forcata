import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EvaderButton } from '../EvaderButton';
import { HeartIcon } from '../icons/HeartIcons';
import { InvitationHeart } from '../icons/InvitationHeart';
import { Button } from '../ui/Button';
import { screenVariants } from '../ui/motion';

export interface InviteScreenProps {
  readonly onYes: () => void;
  readonly evaderActive?: boolean;
}

const BUTTON_WIDTH_CLASSES = 'min-w-[8.5rem] sm:min-w-[10rem]';

export function InviteScreen({ onYes, evaderActive = true }: InviteScreenProps) {
  const [dodges, setDodges] = useState(0);
  const yesRef = useRef<HTMLButtonElement>(null);
  const handleDodge = useCallback((count: number) => setDodges(count), []);

  useEffect(() => {
    if (!evaderActive) {
      setDodges(0);
    }
  }, [evaderActive]);

  return (
    <motion.section
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      aria-labelledby="invite-title"
      className="w-full max-w-5xl"
    >
      <div className="mx-auto grid w-full max-w-4xl items-center gap-4 sm:gap-6 lg:max-w-none lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-10">
        <motion.div
          aria-hidden="true"
          className="flex justify-center lg:justify-end"
          animate={{ y: [0, -6, 0], rotate: [-1, 1, -1] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <InvitationHeart className="h-auto w-44 drop-shadow-[0_18px_24px_rgb(200_37_91_/_0.12)] sm:w-56 lg:w-[16.5rem]" />
        </motion.div>

        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1
            id="invite-title"
            className="font-display text-[clamp(2.35rem,5.1vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-ink"
          >
            ¿Te gustaría{' '}
            <span className="relative inline-block italic text-berry">
              salir conmigo
              <svg
                aria-hidden="true"
                viewBox="0 0 260 16"
                preserveAspectRatio="none"
                fill="none"
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-cata/50 sm:-bottom-2 sm:h-3"
              >
                <path
                  d="M4 9.5C52 3.5 142 2.5 256 7.5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="4"
                />
                <path
                  d="M34 13C88 9 168 8 224 11"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                  opacity="0.65"
                />
              </svg>
            </span>?
          </h1>

          <div className="relative mt-7 flex min-h-[56px] w-full flex-wrap items-center justify-center gap-3 sm:gap-4 lg:justify-start">
            <Button
              ref={yesRef}
              size="md"
              onClick={onYes}
              className={BUTTON_WIDTH_CLASSES}
            >
              Sí
              <HeartIcon className="h-5 w-5 text-white" />
            </Button>
            <EvaderButton active={evaderActive} avoidRef={yesRef} onDodge={handleDodge} />
          </div>

          <div
            className="mt-4 flex min-h-7 w-full items-center justify-center lg:justify-start"
            aria-live="polite"
          >
            <AnimatePresence>
              {evaderActive && dodges > 0 ? (
                <motion.p
                  key="evader-caption"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="text-sm font-semibold text-muted"
                >
                  El “No” se escapa solito.
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
