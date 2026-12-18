import type { VercelRequest, VercelResponse } from '@vercel/node';

const MAX_BODY_BYTES = 8 * 1024;
const UPSTREAM_TIMEOUT_MS = 8000;
const EVENT_NAME = 'forcata.date.confirmed';

const FOOD_LABELS = {
  pizza: 'Pizza',
  sushi: 'Sushi',
  burgers: 'Burgers',
  tacos: 'Tacos',
  tipico: 'Típico',
} as const;

const ROUTINE_NAMES = {
  'upper-body-a': 'Upper Body A',
  'upper-body-b': 'Upper Body B',
  'lower-body-a': 'Lower Body A',
  'lower-body-b': 'Lower Body B',
} as const;

type FoodId = keyof typeof FOOD_LABELS;
type RoutineId = keyof typeof ROUTINE_NAMES;

interface DateAnswers {
  readonly confirmed: true;
  readonly date: string;
  readonly time: string;
  readonly food: FoodId;
  readonly training: boolean;
  readonly routine: RoutineId | null;
}

interface ErrorBody {
  readonly ok: false;
  readonly error: string;
  readonly issues?: readonly string[];
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const SUBMISSION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{7,63}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidCalendarDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const probe = new Date(Date.UTC(year, month - 1, day, 12));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

function isValidSubmissionId(value: unknown): value is string {
  return typeof value === 'string' && SUBMISSION_ID_PATTERN.test(value);
}

function createSubmissionId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }

  return `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isFoodId(value: unknown): value is FoodId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(FOOD_LABELS, value);
}

function isRoutineId(value: unknown): value is RoutineId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ROUTINE_NAMES, value);
}

function parseAnswers(raw: unknown): { answers: DateAnswers } | { issues: string[] } {
  if (!isRecord(raw)) {
    return { issues: ['answers must be an object'] };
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
  if (!TIME_PATTERN.test(time)) {
    issues.push('time must be in HH:mm format');
  }

  const food = raw.food;
  if (!isFoodId(food)) {
    issues.push(`food must be one of ${Object.keys(FOOD_LABELS).join(', ')}`);
  }

  const training = raw.training;
  if (typeof training !== 'boolean') {
    issues.push('training must be a boolean');
  }

  let routine: RoutineId | null = null;
  if (training === true) {
    if (isRoutineId(raw.routine)) {
      routine = raw.routine;
    } else {
      issues.push('routine must be a valid routine id when training is true');
    }
  } else if (training === false) {
    if (raw.routine !== null && raw.routine !== undefined) {
      issues.push('routine must be null when training is false');
    }
  }

  if (issues.length > 0) {
    return { issues };
  }

  return {
    answers: {
      confirmed: true,
      date,
      time,
      food: food as FoodId,
      training: training as boolean,
      routine,
    },
  };
}

function formatTimeLabel(time: string): string {
  const [hourPart, minutePart] = time.split(':');
  const hours = Number(hourPart);
  const minutes = Number(minutePart);
  const suffix = hours < 12 ? 'a. m.' : 'p. m.';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

function buildWebhookPayload(answers: DateAnswers): Record<string, string> {
  return {
    fecha_hora: `${answers.date} ${formatTimeLabel(answers.time)}`,
    comida: FOOD_LABELS[answers.food],
    entrena: answers.training ? 'Si' : 'No',
    rutina: answers.training && answers.routine ? ROUTINE_NAMES[answers.routine] : 'Ninguna',
  };
}

function sendJson(res: VercelResponse, status: number, body: unknown): void {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.status(status).json(body);
}

function sendError(
  res: VercelResponse,
  status: number,
  error: string,
  issues?: readonly string[],
): void {
  const body: ErrorBody = issues ? { ok: false, error, issues } : { ok: false, error };
  sendJson(res, status, body);
}

function readBody(req: VercelRequest): unknown {
  let body: unknown;
  try {
    body = req.body;
  } catch {
    return undefined;
  }

  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as unknown;
    } catch {
      return undefined;
    }
  }

  if (Buffer.isBuffer(body)) {
    try {
      return JSON.parse(body.toString('utf8')) as unknown;
    } catch {
      return undefined;
    }
  }

  return body;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method?.toUpperCase() !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendError(res, 405, 'method_not_allowed');
    return;
  }

  try {
    const body = readBody(req);

    if (!isRecord(body)) {
      console.warn('[api/notify] invalid_request (body unavailable)');
      sendError(res, 400, 'invalid_request');
      return;
    }

    let serialized: string;
    try {
      serialized = JSON.stringify(body);
    } catch {
      sendError(res, 400, 'invalid_request');
      return;
    }

    if (Buffer.byteLength(serialized, 'utf8') > MAX_BODY_BYTES) {
      sendError(res, 413, 'payload_too_large');
      return;
    }

    if (body.version !== 1 || !('answers' in body)) {
      console.warn('[api/notify] invalid_request (bad envelope)');
      sendError(res, 400, 'invalid_request');
      return;
    }

    const parsed = parseAnswers(body.answers);
    if ('issues' in parsed) {
      console.warn(`[api/notify] invalid_answers (${parsed.issues.join('; ')})`);
      sendError(res, 400, 'invalid_answers', parsed.issues);
      return;
    }

    const webhookUrl = process.env.N8N_WEBHOOK_URL?.trim();
    if (!webhookUrl) {
      console.error('[api/notify] N8N_WEBHOOK_URL is not configured');
      sendError(res, 503, 'not_configured');
      return;
    }

    const answers = parsed.answers;
    const submissionId = isValidSubmissionId(body.submissionId)
      ? body.submissionId
      : createSubmissionId();
    const payload = buildWebhookPayload(answers);

    const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Forcata-Event': EVENT_NAME,
    };
    if (secret) {
      headers['x-forcata-secret'] = secret;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    try {
      const upstream = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!upstream.ok) {
        console.error(`[api/notify] n8n webhook responded with ${upstream.status}`);
        sendError(res, 502, 'upstream_error');
        return;
      }
    } catch (error) {
      const reason = error instanceof Error ? error.name : 'unknown';
      console.error(`[api/notify] n8n webhook unreachable (${reason})`);
      sendError(res, 502, 'upstream_unreachable');
      return;
    } finally {
      clearTimeout(timeoutId);
    }

    sendJson(res, 200, { ok: true, delivered: true, submissionId });
  } catch (error) {
    const reason = error instanceof Error ? error.name : 'unknown';
    const detail = error instanceof Error ? error.message : '';
    console.error(`[api/notify] unexpected error (${reason}): ${detail}`);
    sendError(res, 500, 'internal_error');
  }
}
