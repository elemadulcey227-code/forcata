import {
  LOCATION_NAME,
  FOOD_IDS,
  getFoodOption,
  isFoodId,
  routineCatalog,
  type FoodId,
  type RoutineId,
} from './catalog';

export interface DateAnswers {
  readonly confirmed: true;
  readonly date: string;
  readonly time: string;
  readonly food: FoodId;
  readonly training: boolean;
  readonly routine: RoutineId | null;
}

export interface AppointmentSummary {
  readonly date: string;
  readonly dateLabel: string;
  readonly time: string;
  readonly timeLabel: string;
  readonly food: FoodId;
  readonly foodLabel: string;
  readonly training: boolean;
  readonly routineId: RoutineId | null;
  readonly routineName: string | null;
  readonly planLabel: string;
  readonly location: string;
}

export interface WebhookPayload {
  readonly fecha_hora: string;
  readonly comida: string;
  readonly entrena: 'Si' | 'No';
  readonly rutina: string;
}

export class AppointmentValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid appointment response: ${issues.join('; ')}`);
    this.name = 'AppointmentValidationError';
    this.issues = Object.freeze([...issues]);
  }
}

const WEEKDAYS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
] as const;

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const SUBMISSION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{7,63}$/;

interface CalendarParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

function parseCalendarDate(value: string): CalendarParts | null {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const probe = new Date(Date.UTC(year, month - 1, day, 12));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

interface TimeParts {
  readonly hours: number;
  readonly minutes: number;
}

function parseTime(value: string): TimeParts | null {
  const match = TIME_PATTERN.exec(value);
  if (!match) {
    return null;
  }

  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

export function isValidCalendarDate(value: string): boolean {
  return parseCalendarDate(value) !== null;
}

export function isValidTime(value: string): boolean {
  return parseTime(value) !== null;
}

export function formatDateLabel(date: string): string {
  const parts = parseCalendarDate(date);
  if (!parts) {
    throw new RangeError(`Invalid calendar date: ${date}`);
  }

  const weekdayIndex = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12)).getUTCDay();
  const weekday = WEEKDAYS[weekdayIndex];
  const month = MONTHS[parts.month - 1];
  const label = `${weekday}, ${parts.day} de ${month} de ${parts.year}`;

  return `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
}

export function formatTimeLabel(time: string): string {
  const parts = parseTime(time);
  if (!parts) {
    throw new RangeError(`Invalid time: ${time}`);
  }

  const suffix = parts.hours < 12 ? 'a. m.' : 'p. m.';
  const hour12 = parts.hours % 12 === 0 ? 12 : parts.hours % 12;
  const minutes = String(parts.minutes).padStart(2, '0');

  return `${hour12}:${minutes} ${suffix}`;
}

export function isValidSubmissionId(value: unknown): value is string {
  return typeof value === 'string' && SUBMISSION_ID_PATTERN.test(value);
}

export function createSubmissionId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }

  const random = Math.random().toString(36).slice(2, 10);
  return `sub-${Date.now().toString(36)}-${random}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function buildSummary(answers: DateAnswers): AppointmentSummary {
  const food = getFoodOption(answers.food);
  const routine = answers.routine ? routineCatalog.get(answers.routine) : null;
  const planLabel = answers.training
    ? `Entrenamos primero · ${routine?.name ?? ''}`.trim()
    : 'Directo a la cita';

  return Object.freeze({
    date: answers.date,
    dateLabel: formatDateLabel(answers.date),
    time: answers.time,
    timeLabel: formatTimeLabel(answers.time),
    food: answers.food,
    foodLabel: food.label,
    training: answers.training,
    routineId: routine?.id ?? null,
    routineName: routine?.name ?? null,
    planLabel,
    location: LOCATION_NAME,
  });
}

export class AppointmentResponse {
  readonly answers: DateAnswers;
  readonly summary: AppointmentSummary;

  private constructor(answers: DateAnswers) {
    this.answers = answers;
    this.summary = buildSummary(answers);
    Object.freeze(this);
  }

  static from(raw: unknown): AppointmentResponse {
    if (!isRecord(raw)) {
      throw new AppointmentValidationError(['answers must be an object']);
    }

    const issues: string[] = [];

    if (raw.confirmed !== true) {
      issues.push('confirmed must be true');
    }

    const date = typeof raw.date === 'string' ? raw.date : '';
    if (!isValidCalendarDate(date)) {
      issues.push('date must be a real calendar date in YYYY-MM-DD format');
    }

    const time = typeof raw.time === 'string' ? raw.time : '';
    if (!isValidTime(time)) {
      issues.push('time must be in HH:mm format');
    }

    const food = raw.food;
    if (!isFoodId(food)) {
      issues.push(`food must be one of ${FOOD_IDS.join(', ')}`);
    }

    const training = raw.training;
    if (typeof training !== 'boolean') {
      issues.push('training must be a boolean');
    }

    const routine = raw.routine;
    let normalizedRoutine: RoutineId | null = null;

    if (training === true) {
      if (routineCatalog.has(routine)) {
        normalizedRoutine = routine;
      } else {
        issues.push('routine must be a valid routine id when training is true');
      }
    } else if (training === false) {
      if (routine !== null && routine !== undefined) {
        issues.push('routine must be null when training is false');
      }
    }

    if (issues.length > 0) {
      throw new AppointmentValidationError(issues);
    }

    const answers: DateAnswers = Object.freeze({
      confirmed: true,
      date,
      time,
      food: food as FoodId,
      training: training as boolean,
      routine: normalizedRoutine,
    });

    return new AppointmentResponse(answers);
  }

  static tryFrom(raw: unknown): AppointmentResponse | null {
    try {
      return AppointmentResponse.from(raw);
    } catch (error) {
      if (error instanceof AppointmentValidationError) {
        return null;
      }
      throw error;
    }
  }

  toWebhookPayload(): WebhookPayload {
    return Object.freeze({
      fecha_hora: `${this.answers.date} ${formatTimeLabel(this.answers.time)}`,
      comida: this.summary.foodLabel,
      entrena: this.answers.training ? 'Si' : 'No',
      rutina: this.answers.training ? (this.summary.routineName ?? 'Ninguna') : 'Ninguna',
    });
  }
}
