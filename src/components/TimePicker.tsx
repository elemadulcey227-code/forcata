import { ChevronDown } from 'lucide-react';

export type DayPeriod = 'am' | 'pm';

export interface TimePickerProps {
  readonly hour12: number;
  readonly minute: number;
  readonly period: DayPeriod;
  readonly onHourChange: (hour: number) => void;
  readonly onMinuteChange: (minute: number) => void;
  readonly onPeriodChange: (period: DayPeriod) => void;
}

const HOUR_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const MINUTE_OPTIONS = Array.from({ length: 12 }, (_, index) => index * 5);
const PERIOD_OPTIONS: readonly { readonly value: DayPeriod; readonly label: string }[] = [
  { value: 'am', label: 'a. m.' },
  { value: 'pm', label: 'p. m.' },
];

const SELECT_CLASSES =
  'cursor-pointer appearance-none bg-transparent pr-4 text-lg font-extrabold text-ink outline-none';

function SelectChevron() {
  return (
    <ChevronDown
      aria-hidden="true"
      className="pointer-events-none absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
      strokeWidth={2.5}
    />
  );
}

export function TimePicker({
  hour12,
  minute,
  period,
  onHourChange,
  onMinuteChange,
  onPeriodChange,
}: TimePickerProps) {
  const minuteOptions = MINUTE_OPTIONS.includes(minute)
    ? MINUTE_OPTIONS
    : [...MINUTE_OPTIONS, minute].sort((a, b) => a - b);

  return (
    <div>
      <span id="appointment-time-label" className="mb-1.5 block px-1 text-[13px] font-extrabold text-ink">
        Hora
      </span>

      <div className="flex h-14 items-center rounded-2xl border border-berry/15 bg-white/85 px-4 transition duration-200 focus-within:border-berry focus-within:ring-4 focus-within:ring-cata/25">
        <div className="relative">
          <select
            aria-label="Hora"
            value={hour12}
            onChange={(event) => onHourChange(Number(event.target.value))}
            className={SELECT_CLASSES}
          >
            {HOUR_OPTIONS.map((hour) => (
              <option key={hour} value={hour}>
                {hour}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>

        <span aria-hidden="true" className="px-1.5 text-lg font-extrabold text-berry/45">
          :
        </span>

        <div className="relative">
          <select
            aria-label="Minutos"
            value={minute}
            onChange={(event) => onMinuteChange(Number(event.target.value))}
            className={SELECT_CLASSES}
          >
            {minuteOptions.map((option) => (
              <option key={option} value={option}>
                {String(option).padStart(2, '0')}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>

        <div className="relative ml-auto">
          <select
            aria-label="Periodo"
            value={period}
            onChange={(event) => onPeriodChange(event.target.value as DayPeriod)}
            className={SELECT_CLASSES}
          >
            {PERIOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>
      </div>
    </div>
  );
}
