import { ArrowRight, CalendarDays, ChevronDown, Clock3 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent, type MouseEvent } from 'react';
import {
  formatDateLabel,
  formatTimeLabel,
  isValidCalendarDate,
  isValidTime,
} from '../../domain/appointment';
import { TimePicker, type DayPeriod } from '../TimePicker';
import { Button } from '../ui/Button';
import { screenVariants } from '../ui/motion';

export interface ScheduleScreenProps {
  readonly initialDate: string;
  readonly initialTime: string;
  readonly onContinue: (date: string, time: string) => void;
}

interface TimeParts {
  readonly hour12: number;
  readonly minute: number;
  readonly period: DayPeriod;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function validateDate(value: string, today: string): string {
  if (!value) {
    return 'Elige el día de la cita.';
  }
  if (!isValidCalendarDate(value)) {
    return 'Elige un día válido.';
  }
  if (value < today) {
    return 'Esa fecha ya pasó. Elige un día a partir de hoy.';
  }
  return '';
}

function parseInitialTime(value: string): TimeParts {
  if (!isValidTime(value)) {
    return { hour12: 7, minute: 0, period: 'pm' };
  }

  const [hourPart, minutePart] = value.split(':');
  const hours = Number(hourPart);
  const minutes = Number(minutePart);

  return {
    hour12: hours % 12 === 0 ? 12 : hours % 12,
    minute: minutes,
    period: hours >= 12 ? 'pm' : 'am',
  };
}

function toTimeValue(hour12: number, minute: number, period: DayPeriod): string {
  const hour24 =
    period === 'pm' ? (hour12 === 12 ? 12 : hour12 + 12) : hour12 === 12 ? 0 : hour12;
  return `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

const SHORT_MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

function formatCompactDate(value: string): string | null {
  if (!isValidCalendarDate(value)) {
    return null;
  }

  const [yearPart, monthPart, dayPart] = value.split('-');
  const month = SHORT_MONTHS[Number(monthPart) - 1];
  return month ? `${Number(dayPart)} ${month} ${yearPart}` : null;
}

function openNativeDatePicker(event: MouseEvent<HTMLInputElement>) {
  let finePointer: boolean;
  try {
    finePointer = window.matchMedia('(pointer: fine)').matches;
  } catch {
    finePointer = false;
  }

  if (!finePointer) {
    return;
  }

  try {
    (
      event.currentTarget as HTMLInputElement & { showPicker?: () => void }
    ).showPicker?.();
  } catch {
    // Native picker can be blocked; focus/default input behavior still applies.
  }
}

export function ScheduleScreen({ initialDate, initialTime, onContinue }: ScheduleScreenProps) {
  const today = getLocalTodayIso();
  const initialParts = parseInitialTime(initialTime);
  const [date, setDate] = useState(initialDate);
  const [hour12, setHour12] = useState(initialParts.hour12);
  const [minute, setMinute] = useState(initialParts.minute);
  const [period, setPeriod] = useState<DayPeriod>(initialParts.period);
  const [touchedDate, setTouchedDate] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const dateError = validateDate(date, today);
  const compactDate = formatCompactDate(date);
  const timeValue = toTimeValue(hour12, minute, period);
  const showDateError = (attempted || touchedDate) && dateError !== '';
  const hasPreview = dateError === '';
  const previewDate = hasPreview ? formatDateLabel(date) : '';
  const previewTime = hasPreview ? formatTimeLabel(timeValue) : '';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAttempted(true);
    if (dateError) {
      return;
    }
    onContinue(date, timeValue);
  };

  return (
    <motion.section
      variants={screenVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      aria-labelledby="schedule-title"
      className="w-full max-w-5xl"
    >
      <div className="glass-card grid gap-7 overflow-hidden rounded-[2.25rem] p-6 sm:p-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-10 lg:p-10">
        <div className="text-center lg:text-left">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-blush text-berry shadow-soft lg:mx-0">
            <CalendarDays aria-hidden="true" className="h-6 w-6" strokeWidth={2.1} />
          </div>
          <h1
            id="schedule-title"
            className="font-display text-[clamp(2.1rem,4.2vw,3.15rem)] font-bold leading-[1.04] tracking-[-0.03em] text-ink"
          >
            ¿Cuándo tienes tiempo libre?
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted sm:text-base lg:mx-0">
            Tú eliges el día y la hora; yo me encargo del resto.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="min-w-0 max-w-full">
          <div className="min-w-0">
            <label
              htmlFor="appointment-date"
              className="mb-1.5 block px-1 text-[13px] font-extrabold text-ink"
            >
              Día
            </label>
            <div
              className={`relative h-14 min-w-0 max-w-full overflow-hidden rounded-2xl border bg-white/85 transition duration-200 focus-within:border-berry focus-within:ring-4 focus-within:ring-cata/25 ${
                showDateError ? 'border-berry' : 'border-berry/15'
              }`}
            >
              <CalendarDays
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-[1.15rem] w-[1.15rem] -translate-y-1/2 text-berry"
                strokeWidth={2.2}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 flex h-14 items-center justify-center px-11 text-base font-bold ${
                  compactDate ? 'text-ink' : 'text-muted'
                }`}
              >
                {compactDate ?? 'Elige un día'}
              </span>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={2.3}
              />
              <input
                id="appointment-date"
                name="date"
                type="date"
                value={date}
                min={today}
                onChange={(event) => setDate(event.target.value)}
                onBlur={() => setTouchedDate(true)}
                onClick={openNativeDatePicker}
                aria-invalid={showDateError ? true : undefined}
                aria-describedby={showDateError ? 'appointment-date-error' : undefined}
                className="absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
              />
            </div>
            {showDateError ? (
              <p
                id="appointment-date-error"
                role="alert"
                className="mt-1.5 px-1 text-xs font-semibold leading-snug text-berry"
              >
                {dateError}
              </p>
            ) : null}
          </div>

          <div className="mt-4">
            <TimePicker
              hour12={hour12}
              minute={minute}
              period={period}
              onHourChange={setHour12}
              onMinuteChange={setMinute}
              onPeriodChange={setPeriod}
            />
          </div>

          <AnimatePresence initial={false}>
            {hasPreview ? (
              <motion.div
                key="schedule-preview"
                initial={{ opacity: 0, height: 0, y: -4 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-3 flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white bg-gradient-to-br from-petal via-white to-lilac/60 px-3.5 py-3 text-center text-[13px] font-bold text-ink sm:flex-row sm:gap-2.5 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-berry"
                      strokeWidth={2.2}
                    />
                    {previewDate}
                  </span>
                  <span aria-hidden="true" className="hidden h-3.5 w-px bg-berry/20 sm:block" />
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-berry"
                      strokeWidth={2.2}
                    />
                    {previewTime}
                  </span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <Button type="submit" size="md" fullWidth className="mt-4">
            Elegir comida
            <ArrowRight aria-hidden="true" className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.3} />
          </Button>
        </form>
      </div>
    </motion.section>
  );
}
