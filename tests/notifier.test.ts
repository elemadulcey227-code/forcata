import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AppointmentNotifier,
  HttpNotificationTransport,
  NotificationHttpError,
  OUTBOX_STORAGE_KEY,
  type NotificationTransport,
  type NotifyRequest,
  type NotifyResponse,
  type StorageLike,
} from '../src/application/notifier';
import type { DateAnswers } from '../src/domain/appointment';

const answers: DateAnswers = Object.freeze({
  confirmed: true,
  date: '2026-12-18',
  time: '19:30',
  food: 'pizza',
  training: false,
  routine: null,
});

class MemoryStorage implements StorageLike {
  readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

function okResponse(request: NotifyRequest): NotifyResponse {
  return { ok: true, delivered: true, submissionId: request.submissionId };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('AppointmentNotifier', () => {
  it('sends a queued request and clears the outbox on success', async () => {
    const storage = new MemoryStorage();
    const send = vi.fn(async (request: NotifyRequest) => okResponse(request));
    const transport: NotificationTransport = { send };
    const notifier = new AppointmentNotifier(transport, storage, () => 'sub-00000001');

    const outcome = await notifier.notify(answers);

    expect(outcome).toBe('sent');
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[0]).toEqual({
      version: 1,
      submissionId: 'sub-00000001',
      answers,
    });
    expect(notifier.pendingCount()).toBe(0);
    expect(JSON.parse(storage.getItem(OUTBOX_STORAGE_KEY) ?? '[]')).toEqual([]);
  });

  it('keeps a failed request and delivers it on a later flush', async () => {
    const storage = new MemoryStorage();
    const send = vi
      .fn<NotificationTransport['send']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockImplementation(async (request) => okResponse(request));
    const notifier = new AppointmentNotifier({ send }, storage, () => 'sub-00000002');

    expect(await notifier.notify(answers)).toBe('queued');
    expect(notifier.pendingCount()).toBe(1);

    const stored = JSON.parse(storage.getItem(OUTBOX_STORAGE_KEY) ?? '[]') as Array<{
      attempts: number;
    }>;
    expect(stored[0]?.attempts).toBe(1);

    expect(await notifier.flush()).toBe('sent');
    expect(send).toHaveBeenCalledTimes(2);
    expect(notifier.pendingCount()).toBe(0);
  });

  it('does not lose a submission added while a flush is in flight', async () => {
    const storage = new MemoryStorage();
    const gate = deferred<void>();
    const firstCall = deferred<void>();
    const ids = ['sub-00000011', 'sub-00000012'];
    let idIndex = 0;

    const send = vi.fn(async (request: NotifyRequest) => {
      if (request.submissionId === ids[0]) {
        firstCall.resolve();
        await gate.promise;
      }
      return okResponse(request);
    });

    const notifier = new AppointmentNotifier({ send }, storage, () => ids[idIndex++] ?? 'sub-x');
    const first = notifier.notify(answers);
    await firstCall.promise;
    const second = notifier.notify(answers);

    gate.resolve();
    await expect(Promise.all([first, second])).resolves.toEqual(['sent', 'sent']);
    expect(send).toHaveBeenCalledTimes(2);
    expect(notifier.pendingCount()).toBe(0);
  });

  it('stops draining at the first failure and preserves order', async () => {
    const storage = new MemoryStorage();
    let offline = true;
    const send = vi.fn(async (request: NotifyRequest) => {
      if (offline) {
        throw new Error('still offline');
      }
      return okResponse(request);
    });
    const ids = ['sub-00000021', 'sub-00000022'];
    let idIndex = 0;
    const notifier = new AppointmentNotifier({ send }, storage, () => ids[idIndex++] ?? 'sub-x');

    expect(await notifier.notify(answers)).toBe('queued');
    expect(await notifier.notify(answers)).toBe('queued');
    expect(notifier.pendingCount()).toBe(2);
    expect(send).toHaveBeenCalledTimes(2);

    offline = false;
    expect(await notifier.flush()).toBe('sent');
    expect(send.mock.calls.map(([request]) => request.submissionId)).toEqual([
      'sub-00000021',
      'sub-00000021',
      'sub-00000021',
      'sub-00000022',
    ]);
    expect(notifier.pendingCount()).toBe(0);
  });

  it('drops a permanently rejected request and delivers the next queued one', async () => {
    const storage = new MemoryStorage();
    storage.setItem(
      OUTBOX_STORAGE_KEY,
      JSON.stringify([
        {
          request: {
            version: 1,
            submissionId: 'sub-bad-0001',
            answers: {
              confirmed: true,
              date: '2026-12-18',
              time: '19:30',
              food: 'pizza',
              training: true,
              routine: 'upper-body',
            },
          },
          attempts: 3,
        },
        {
          request: { version: 1, submissionId: 'sub-good-0002', answers },
          attempts: 0,
        },
      ]),
    );

    const send = vi.fn(async (request: NotifyRequest) => {
      if (request.submissionId === 'sub-bad-0001') {
        throw new NotificationHttpError(400);
      }
      return okResponse(request);
    });
    const notifier = new AppointmentNotifier({ send }, storage);

    expect(await notifier.flush()).toBe('sent');
    expect(send.mock.calls.map(([request]) => request.submissionId)).toEqual([
      'sub-bad-0001',
      'sub-good-0002',
    ]);
    expect(notifier.pendingCount()).toBe(0);
  });

  it('keeps a retryable HTTP failure queued until the next flush', async () => {
    const storage = new MemoryStorage();
    const send = vi
      .fn<NotificationTransport['send']>()
      .mockRejectedValueOnce(new NotificationHttpError(503))
      .mockImplementation(async (request) => okResponse(request));
    const notifier = new AppointmentNotifier({ send }, storage, () => 'sub-00000051');

    expect(await notifier.notify(answers)).toBe('queued');
    expect(notifier.pendingCount()).toBe(1);

    expect(await notifier.flush()).toBe('sent');
    expect(notifier.pendingCount()).toBe(0);
  });

  it('returns sent when there is nothing pending', async () => {
    const send = vi.fn(async (request: NotifyRequest) => okResponse(request));
    const notifier = new AppointmentNotifier({ send }, new MemoryStorage());
    expect(await notifier.flush()).toBe('sent');
    expect(send).not.toHaveBeenCalled();
  });

  it('ignores corrupt or malformed outbox data', () => {
    const storage = new MemoryStorage();
    storage.setItem(OUTBOX_STORAGE_KEY, '{not-json');
    const notifier = new AppointmentNotifier(
      { send: vi.fn(async (request: NotifyRequest) => okResponse(request)) },
      storage,
    );
    expect(notifier.pendingCount()).toBe(0);

    storage.setItem(
      OUTBOX_STORAGE_KEY,
      JSON.stringify([{ request: { version: 1, submissionId: 'short', answers: {} }, attempts: 0 }]),
    );
    expect(notifier.pendingCount()).toBe(0);
  });

  it('falls back to an in-memory queue when storage throws', async () => {
    const brokenStorage: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    const send = vi
      .fn<NotificationTransport['send']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockImplementation(async (request) => okResponse(request));
    const notifier = new AppointmentNotifier({ send }, brokenStorage, () => 'sub-00000031');

    expect(await notifier.notify(answers)).toBe('queued');
    expect(notifier.pendingCount()).toBe(1);
    expect(await notifier.flush()).toBe('sent');
    expect(notifier.pendingCount()).toBe(0);
  });

  it('works without storage', async () => {
    const send = vi
      .fn<NotificationTransport['send']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockImplementation(async (request) => okResponse(request));
    const notifier = new AppointmentNotifier({ send }, null, () => 'sub-00000032');

    expect(await notifier.notify(answers)).toBe('queued');
    expect(await notifier.flush()).toBe('sent');
  });
});

describe('HttpNotificationTransport', () => {
  it('posts to /api/notify by default and returns the parsed result', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, delivered: true, submissionId: 'sub-00000041' }),
    }));
    vi.stubGlobal('fetch', fetchMock);
    const transport = new HttpNotificationTransport();
    const request: NotifyRequest = {
      version: 1,
      submissionId: 'sub-00000041',
      answers,
    };

    const result = await transport.send(request);

    expect(result).toEqual({ ok: true, delivered: true, submissionId: 'sub-00000041' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/notify');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(JSON.parse(String(init.body))).toEqual(request);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('throws a retryable NotificationHttpError on 5xx responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 503, json: async () => ({ ok: false }) })),
    );
    const transport = new HttpNotificationTransport('/custom');
    const error = await transport
      .send({ version: 1, submissionId: 'sub-00000042', answers })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(NotificationHttpError);
    expect((error as NotificationHttpError).status).toBe(503);
    expect((error as NotificationHttpError).retryable).toBe(true);
  });

  it('throws a non-retryable NotificationHttpError on 4xx responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 400, json: async () => ({ ok: false }) })),
    );
    const transport = new HttpNotificationTransport();
    const error = await transport
      .send({ version: 1, submissionId: 'sub-00000045', answers })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(NotificationHttpError);
    expect((error as NotificationHttpError).status).toBe(400);
    expect((error as NotificationHttpError).retryable).toBe(false);
  });

  it('throws on invalid success bodies', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ ok: 'yes' }) })),
    );
    const transport = new HttpNotificationTransport();
    await expect(
      transport.send({ version: 1, submissionId: 'sub-00000043', answers }),
    ).rejects.toThrow('invalid response');
  });

  it('keeps the request submission id when the endpoint omits it', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ ok: true }) })),
    );
    const transport = new HttpNotificationTransport();
    await expect(
      transport.send({ version: 1, submissionId: 'sub-00000044', answers }),
    ).resolves.toEqual({ ok: true, delivered: true, submissionId: 'sub-00000044' });
  });
});
