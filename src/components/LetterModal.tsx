import { ArrowRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { HeartIcon } from './icons/HeartIcons';
import { Button } from './ui/Button';

export interface LetterModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const LETTER_URL = 'https://forcata.vercel.app/';
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

export function LetterModal({ open, onClose }: LetterModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<'envelope' | 'letter'>('envelope');
  const [opening, setOpening] = useState(false);
  useDialogFocus(open, dialogRef, onClose);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (stage === 'letter') {
      dialogRef.current?.focus({ preventScroll: true });
    }
  }, [stage]);

  const handleOpenEnvelope = () => {
    if (opening) {
      return;
    }
    setOpening(true);
    timerRef.current = window.setTimeout(
      () => {
        setStage('letter');
      },
      prefersReducedMotion ? 40 : 680,
    );
  };

  const content = (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="letter-modal"
          className="fixed inset-0 z-[90] overflow-y-auto bg-ink/45 p-4 backdrop-blur-md sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: 'easeOut' }}
        >
          <div className="flex min-h-full items-center justify-center">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Carta para Catalina"
              tabIndex={-1}
              className="relative w-full max-w-2xl outline-none"
            >
              <AnimatePresence mode="wait">
                {stage === 'envelope' ? (
                  <motion.div
                    key="envelope"
                    className="flex flex-col items-center"
                    initial={{ opacity: 0, y: 24, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 16, scale: 0.96 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.36, ease: EASE_SOFT }}
                  >
                    <button
                      type="button"
                      onClick={handleOpenEnvelope}
                      disabled={opening}
                      aria-label="Abrir carta para Catalina"
                      className="focus-ring group relative block w-[19rem] max-w-full cursor-pointer rounded-[1.75rem] sm:w-[22rem]"
                      style={{ perspective: '1200px' }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -inset-8 -z-10 rounded-full bg-cata/30 blur-3xl"
                      />

                      <span
                        aria-hidden="true"
                        className="relative block aspect-[1.42/1] w-full transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-[-1.2deg] group-active:scale-[0.98]"
                      >
                        <span className="absolute inset-0 block overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#FFE6EE] via-[#FFD5E2] to-[#FFC3D7] shadow-[0_30px_60px_-24px_rgba(178,31,82,0.55)] ring-1 ring-white/70">
                          <span className="absolute inset-x-0 top-0 block h-1/2 bg-gradient-to-b from-[#F7A9C4]/45 to-transparent" />
                          <span
                            className="absolute inset-0 block bg-gradient-to-b from-[#FFE2EC] via-[#FFD2E1] to-[#FFBED3]"
                            style={{ clipPath: 'polygon(0 28%, 50% 66%, 100% 28%, 100% 100%, 0 100%)' }}
                          />
                          <svg
                            viewBox="0 0 400 282"
                            preserveAspectRatio="none"
                            className="absolute inset-0 h-full w-full opacity-70"
                          >
                            <path
                              d="M0 79L200 186L400 79"
                              fill="none"
                              stroke="#FFFFFF"
                              strokeOpacity="0.8"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>

                          <span className="absolute inset-x-0 bottom-[8%] z-30 block text-center">
                            <span className="block font-display text-[1.9rem] font-bold italic leading-none tracking-[-0.02em] text-berry sm:text-[2.2rem]">
                              Para Catalina
                            </span>
                            <span className="mt-2 block text-[11px] font-extrabold uppercase tracking-[0.18em] text-berry/70 transition-colors duration-200 group-hover:text-berry">
                              {opening ? 'Abriendo…' : 'Toca para abrir'}
                            </span>
                          </span>
                        </span>

                        <motion.span
                          className="pointer-events-none absolute inset-x-0 top-0 block h-[65%] origin-top"
                          style={{ transformStyle: 'preserve-3d', zIndex: opening ? 5 : 40 }}
                          animate={{ rotateX: opening ? -165 : 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0.01 : 0.62,
                            ease: [0.4, 0, 0.2, 1],
                          }}
                        >
                          <span
                            className="relative block h-full w-full overflow-hidden rounded-t-[1.75rem]"
                            style={{
                              clipPath: 'polygon(0 0, 100% 0, 52% 100%)',
                              background:
                                'linear-gradient(145deg, #FF9CBC 0%, #FF6E9F 46%, #E54582 100%)',
                            }}
                          >
                            <span className="absolute inset-0 block bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.38),transparent_46%)]" />
                            <span className="absolute inset-x-0 bottom-0 block h-1/2 bg-gradient-to-t from-[#B21F52]/20 to-transparent" />
                          </span>
                        </motion.span>

                        <motion.span
                          className="absolute left-1/2 top-[54%] z-50 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-cata to-berry text-white shadow-glow ring-4 ring-white/70"
                          animate={{
                            opacity: opening ? 0 : 1,
                            scale: opening ? 0.4 : 1,
                            rotate: opening ? -25 : 0,
                          }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.25 }}
                        >
                          <HeartIcon className="h-5 w-5" />
                          <span className="absolute inset-1 rounded-full border border-white/35" />
                        </motion.span>
                      </span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="letter"
                    className="relative w-full overflow-hidden rounded-[2rem] border border-white bg-[#FFFDF9] shadow-glow"
                    initial={{ opacity: 0, y: 24, scale: 0.96, rotate: -0.6 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, y: 12, scale: 0.97 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.38, ease: EASE_SOFT }}
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-blush/70 bg-gradient-to-r from-petal via-white to-lilac/50 px-5 py-3 sm:px-8 sm:py-4">
                      <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-berry">
                        <HeartIcon className="h-3.5 w-3.5" />
                        Para Catalina
                      </span>
                      <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar carta"
                        className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors duration-200 hover:bg-white hover:text-ink"
                      >
                        <X aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
                      </button>
                    </div>

                    <div className="max-h-[calc(100dvh-15rem)] overflow-y-auto overscroll-contain px-6 py-6 sm:px-10 sm:py-8">
                      <h2 className="font-display text-[2rem] font-bold leading-none tracking-[-0.02em] text-ink sm:text-[2.35rem]">
                        Hola Catalina,
                      </h2>

                      <div className="mt-5 space-y-4 text-[15px] leading-[1.7] text-ink/85 sm:text-base">
                        <p>
                          Gracias por tomar la iniciativa y poner en tu historia de Instagram la opción
                          de que prácticamente cualquier persona te deje un mensaje. Ojalá que este no
                          lo percibas como uno más.
                        </p>
                        <p>
                          La primera vez que te vi fue en el gym del ITM, hace 5 meses más o menos. De
                          verdad que me causaste un “Wow”.
                        </p>
                        <p>
                          No quiero caer en lo típico y llenarte de elogios diciéndote lo atractiva que
                          eres, más bien, me gustaría mucho descubrir a la verdadera Catalina. La que va
                          más allá de las redes sociales.
                        </p>
                        <p>
                          No me conoces, una vez cruzamos palabras en los lockers pero quizá no te
                          acuerdas, y ojalá no te tomes esto como una estafa o algo parecido porque no lo
                          es hahaha. Solo quise que supieras que me interesas como persona y ojalá me des
                          la oportunidad de conocerte.
                        </p>
                        <p>
                          Tienes todo tu derecho de mirar quién soy, mi ig es{' '}
                          <strong className="font-extrabold text-ink">dulceyemmanuel</strong>. En caso de
                          que te guste esta carta me puedes escribir a la hora que quieras:{' '}
                          <strong className="font-extrabold text-ink">3217089486</strong>.
                        </p>
                        <p>
                          Quiero dejarte esta sorpresa hecha solo para ti por si algún día te animas a
                          salir:{' '}
                          <button
                            type="button"
                            onClick={onClose}
                            className="focus-ring inline rounded-sm font-extrabold text-berry underline decoration-cata/50 decoration-2 underline-offset-2 transition-colors duration-200 hover:decoration-berry"
                          >
                            {LETTER_URL}
                          </button>
                        </p>
                        <p className="rounded-2xl bg-petal/70 px-4 py-3 text-sm leading-relaxed text-muted">
                          <strong className="font-extrabold text-ink">Pdt:</strong> Si decides no hacer
                          nada lo entenderé y no hay ningún problema.
                        </p>
                      </div>

                      <p className="mt-6 pr-1 text-right font-display text-[1.9rem] font-semibold italic leading-none text-berry">
                        Emmanuel
                      </p>
                    </div>

                    <div className="border-t border-blush/70 bg-cream/80 px-5 py-4 sm:px-8">
                      <Button type="button" size="md" fullWidth onClick={onClose}>
                        Abrir la invitación
                        <ArrowRight
                          aria-hidden="true"
                          className="h-[1.1rem] w-[1.1rem]"
                          strokeWidth={2.3}
                        />
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(content, document.body);
}
