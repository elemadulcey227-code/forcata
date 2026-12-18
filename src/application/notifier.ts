import {
  createSubmissionId,
  isValidSubmissionId,
  type DateAnswers,
} from '../domain/appointment';

export interface NotifyRequest {
  readonly version: 1;
  readonly submissionId: string;
  readonly answers: DateAnswers;
}

export interface NotifyResponse {
  readonly ok: true;
  readonly delivered: boolean;
  readonly submissionId: string;
}

export interface NotificationTransport {
  send(request: NotifyRequest): Promise<NotifyResponse>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type DeliveryOutcome = 'sent' | 'queued';
export type DeliveryStatus = 'idle' | 'sending' | DeliveryOutcome;

export const OUTBOX_STORAGE_KEY = 'forcata.outbox.v1';
const REQUEST_TIMEOUT_MS = 9000;

interface OutboxEntry {
  readonly request: NotifyRequest;
  readonly attempts: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOutboxEntry(value: unknown): value is OutboxEntry {
  if (!isRecord(value) || !isRecord(value.request)) {
    return false;
  }

  const request = value.request;
  return (
    request.version === 1 &&
    isValidSubmissionId(request.submissionId) &&
    isRecord(request.answers) &&
    typeof value.attempts === 'number'
  );
}

export class NotificationHttpError extends Error {
  readonly status: number;
  readonly retryable: boolean;

  constructor(status: number) {
    super(`Notification endpoint responded with ${status}`);
    this.name = 'NotificationHttpError';
    this.status = status;
    this.retryable = status >= 500 || status === 408 || status === 429;
  }
}

export class HttpNotificationTransport implements NotificationTransport {
  private readonly endpoint: string;

  constructor(endpoint = '/api/notify') {
    this.endpoint = endpoint;
  }

  async send(request: NotifyRequest): Promise<NotifyResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new NotificationHttpError(response.status);
      }

      const data: unknown = await response.json().catch(() => null);
      if (!isRecord(data) || data.ok !== true) {
        throw new Error('Notification endpoint returned an invalid response');
      }

      return {
        ok: true,
        delivered: data.delivered !== false,
        submissionId:
          typeof data.submissionId === 'string' ? data.submissionId : request.submissionId,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

export class AppointmentNotifier {
  private readonly transport: NotificationTransport;
  private readonly storage: StorageLike | null;
  private readonly makeId: () => string;
  private memoryQueue: OutboxEntry[] = [];
  private inFlight: Promise<DeliveryOutcome> | null = null;

  constructor(
    transport: NotificationTransport,
    storage: StorageLike | null,
    makeId: () => string = createSubmissionId,
  ) {
    this.transport = transport;
    this.storage = storage;
    this.makeId = makeId;
  }

  async notify(answers: DateAnswers): Promise<DeliveryOutcome> {
    const request: NotifyRequest = Object.freeze({
      version: 1,
      submissionId: this.makeId(),
      answers,
    });
    const queue = this.readQueue();
    queue.push({ request, attempts: 0 });
    this.writeQueue(queue);
    return this.flush();
  }

  flush(): Promise<DeliveryOutcome> {
    if (!this.inFlight) {
      this.inFlight = this.drain().finally(() => {
        this.inFlight = null;
      });
    }
    return this.inFlight;
  }

  pendingCount(): number {
    return this.readQueue().length;
  }

  private async drain(): Promise<DeliveryOutcome> {
    for (;;) {
      const queue = this.readQueue();
      const entry = queue[0];
      if (!entry) {
        return 'sent';
      }

      try {
        await this.transport.send(entry.request);
      } catch (error) {
        const latest = this.readQueue();
        const index = latest.findIndex(
          (item) => item.request.submissionId === entry.request.submissionId,
        );

        if (error instanceof NotificationHttpError && !error.retryable) {
          if (index < 0) {
            return 'queued';
          }
          latest.splice(index, 1);
          this.writeQueue(latest);
          continue;
        }

        if (index >= 0) {
          latest[index] = { ...entry, attempts: entry.attempts + 1 };
        }
        this.writeQueue(latest);
        return 'queued';
      }

      const latest = this.readQueue();
      const index = latest.findIndex(
        (item) => item.request.submissionId === entry.request.submissionId,
      );
      if (index >= 0) {
        latest.splice(index, 1);
      }
      this.writeQueue(latest);
    }
  }

  private readQueue(): OutboxEntry[] {
    if (!this.storage) {
      return [...this.memoryQueue];
    }

    try {
      const raw = this.storage.getItem(OUTBOX_STORAGE_KEY);
      if (!raw) {
        this.memoryQueue = [];
        return [];
      }

      const parsed: unknown = JSON.parse(raw);
      const entries = Array.isArray(parsed) ? parsed.filter(isOutboxEntry) : [];
      this.memoryQueue = entries.map((entry) => ({ ...entry }));
      return entries.map((entry) => ({ ...entry }));
    } catch {
      return [...this.memoryQueue];
    }
  }

  private writeQueue(queue: readonly OutboxEntry[]): void {
    this.memoryQueue = queue.map((entry) => ({ ...entry }));

    if (!this.storage) {
      return;
    }

    try {
      this.storage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(queue));
    } catch {
      // Storage can be unavailable in private browsing; the in-memory queue still works.
    }
  }
}

function resolveStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createNotifier(): AppointmentNotifier {
  return new AppointmentNotifier(new HttpNotificationTransport(), resolveStorage());
}

export const notifier = createNotifier();
