import {
  CalendarDays,
  Check,
  Clock3,
  Dumbbell,
  LoaderCircle,
  MapPin,
  Utensils,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { DeliveryStatus } from '../../application/notifier';
import type { AppointmentSummary } from '../../domain/appointment';
import { HeartIcon } from '../icons/HeartIcons';
import { WhatsAppIcon } from '../icons/WhatsAppIcon';
import { CelebrationConfetti } from '../ui/CelebrationConfetti';
import { screenVariants } from '../ui/motion';

const WHATSAPP_CONTACT_URL = 'https://wa.me/dulceyemmanuel?s=p';

export interface FinalScreenProps {
  readonly summary: AppointmentSummary;
  readonly deliveryStatus: DeliveryStatus;
}

function DeliveryNote({ status }: { readonly status: DeliveryStatus }) {
  if (status === 'idle') {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-6 items-center justify-center gap-2 px-1 text-xs font-semibold leading-relaxed text-muted lg:justify-start"
    >
      {status === 'sending' ? (
        <>
          <LoaderCircle aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin text-berry" />
          <span>Avisándole a Emmanuel…</span>
        </>
      ) : null}
      {status === 'sent' ? (
        <>
          <span className="grid h-[1.1rem] w-[1.1rem] shrink-0 place-items-center rounded-full bg-mint-ink text-white">
            <Check aria-hidden="true" className="h-3 w-3" strokeWidth={3.2} />
          </span>
          <span>Ahora puedes hablar con Emmanuel 💌</span>
        </>
      ) : null}
      {status === 'queued' ? (
        <>
          <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-berry" />
          <span>Tu respuesta quedó guardada para enviarla en un momentico.</span>
        </>
      ) : null}
    </div>
  );
}

export function FinalScreen({ summary, deliveryStatus }: FinalScreenProps) {
  return (
    <motion.section
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      aria-labelledby="final-title"
      className="w-full max-w-4xl"
    >
      <div className="glass-card relative overflow-hidden rounded-[2.25rem] p-6 sm:p-8 lg:p-9">
        <CelebrationConfetti />

        <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center lg:gap-8">
          <div className="text-center lg:text-left">
            <div className="relative mx-auto mb-4 grid h-14 w-14 -rotate-6 place-items-center rounded-[1.15rem] bg-gradient-to-br from-cata to-berry text-white shadow-glow lg:mx-0">
              <HeartIcon className="h-7 w-7" />
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-butter text-butter-ink shadow-soft"
              >
                <span className="text-xs leading-none">✦</span>
              </span>
            </div>

            <h1
              id="final-title"
              className="font-display text-[clamp(2.05rem,4.3vw,3.05rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink"
            >
              Me alegra que hayas dicho que <span className="italic text-berry">sí</span>
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/75 px-3.5 py-1.5 text-xs font-bold text-ink shadow-soft sm:text-[13px]">
                <Utensils aria-hidden="true" className="h-3.5 w-3.5 text-berry" strokeWidth={2.2} />
                <span>
                  <span className="text-muted">Comida · </span>
                  {summary.foodLabel}
                </span>
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/75 px-3.5 py-1.5 text-xs font-bold text-ink shadow-soft sm:text-[13px]">
                {summary.training ? (
                  <>
                    <Dumbbell aria-hidden="true" className="h-3.5 w-3.5 text-berry" strokeWidth={2.2} />
                    <span>
                      <span className="text-muted">Entrenamos · </span>
                      {summary.routineName ?? ''}
                    </span>
                  </>
                ) : (
                  <>
                    <HeartIcon className="h-3.5 w-3.5 text-berry" />
                    <span>
                      <span className="text-muted">Plan · </span>
                      Directo a la cita
                    </span>
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 flex flex-col items-center gap-3 lg:items-start">
              <DeliveryNote status={deliveryStatus} />

              {deliveryStatus === 'sent' ? (
                <a
                  href={WHATSAPP_CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-br from-wa to-wa-dark px-5 py-2.5 text-sm font-extrabold text-white shadow-soft transition duration-200 ease-out hover:brightness-105 active:scale-[0.98]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Hablar por WhatsApp
                  <span className="sr-only"> (abre en una pestaña nueva)</span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.65rem] border border-white bg-gradient-to-br from-petal via-white to-lilac/70 px-4 py-5 text-center shadow-soft sm:px-6 sm:py-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-cata/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 -left-10 h-28 w-28 rounded-full bg-for/10 blur-2xl"
            />

            <div className="relative">
              <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-berry text-white shadow-glow">
                <MapPin aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.3} />
              </div>
              <p className="mt-2.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-berry">
                Nos vemos en el
              </p>
              <p className="mt-1 font-display text-[2rem] font-bold leading-tight tracking-[-0.025em] text-ink sm:text-[2.35rem]">
                CC La Central
              </p>

              <div className="mt-3.5 flex flex-col items-center gap-1.5 text-[13px] font-bold text-ink sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-berry"
                    strokeWidth={2.2}
                  />
                  {summary.dateLabel}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-berry"
                    strokeWidth={2.2}
                  />
                  {summary.timeLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
