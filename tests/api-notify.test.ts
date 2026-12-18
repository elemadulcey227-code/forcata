import type { VercelRequest, VercelResponse } from '@vercel/node';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../api/notify';

const WEBHOOK_URL = 'https://n8n.example.test/webhook/forcata-cita';

const validBody = {
  version: 1,
  submissionId: 'sub-12345678',
  answers: {
    confirmed: true,
    date: '2026-12-18',
    time: '19:30',
    food: 'pizza',
    training: true,
    routine: 'upper-body-a',
  },
};

interface MockResponse {
  res: VercelResponse;
  statusCode: number;
  headers: Record<string, string | string[]>;
  body: unknown;
}

function createResponse(): MockResponse {
  const state: MockResponse = {
    res: undefined as unknown as VercelResponse,
    statusCode: 200,
    headers: {},
    body: undefined,
  };

  const res = {
    setHeader(name: string, value: string | string[]) {
      state.headers[name.toLowerCase()] = value;
      return res;
    },
    status(code: number) {
      state.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      state.body = payload;
      return res;
    },
  } as unknown as VercelResponse;

  state.res = res;
  return state;
}

function createRequest(overrides: Partial<VercelRequest> = {}): VercelRequest {
  return {
    method: 'POST',
    body: validBody,
    ...overrides,
  } as VercelRequest;
}

function mockFetchOk() {
  const fetchMock = vi.fn(async () => ({ ok: true, status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.stubEnv('N8N_WEBHOOK_URL', WEBHOOK_URL);
  vi.stubEnv('N8N_WEBHOOK_SECRET', '');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('POST /api/notify', () => {
  it('rejects non-POST methods', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();

    await handler(createRequest({ method: 'GET' }), mock.res);

    expect(mock.statusCode).toBe(405);
    expect(mock.headers.allow).toBe('POST');
    expect(mock.body).toEqual({ ok: false, error: 'method_not_allowed' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects non-object bodies', async () => {
    const mock = createResponse();
    await handler(createRequest({ body: ['not', 'an', 'object'] }), mock.res);
    expect(mock.statusCode).toBe(400);
    expect(mock.body).toEqual({ ok: false, error: 'invalid_request' });
  });

  it('accepts a JSON string body', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();
    await handler(createRequest({ body: JSON.stringify(validBody) }), mock.res);
    expect(mock.statusCode).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns 400 when the platform body parser throws on malformed JSON', async () => {
    const mock = createResponse();
    const request = {
      method: 'POST',
      get body(): never {
        throw new SyntaxError('Unexpected token in JSON');
      },
    } as unknown as VercelRequest;

    await handler(request, mock.res);

    expect(mock.statusCode).toBe(400);
    expect(mock.body).toEqual({ ok: false, error: 'invalid_request' });
  });

  it('rejects unsupported versions', async () => {
    const mock = createResponse();
    await handler(createRequest({ body: { ...validBody, version: 2 } }), mock.res);
    expect(mock.statusCode).toBe(400);
    expect(mock.body).toEqual({ ok: false, error: 'invalid_request' });
  });

  it('rejects oversized payloads', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();
    await handler(
      createRequest({ body: { ...validBody, padding: 'x'.repeat(9000) } }),
      mock.res,
    );
    expect(mock.statusCode).toBe(413);
    expect(mock.body).toEqual({ ok: false, error: 'payload_too_large' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects invalid answers before touching n8n', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();
    await handler(
      createRequest({
        body: { ...validBody, answers: { ...validBody.answers, training: true, routine: null } },
      }),
      mock.res,
    );

    expect(mock.statusCode).toBe(400);
    expect(mock.body).toMatchObject({ ok: false, error: 'invalid_answers' });
    expect((mock.body as { issues: string[] }).issues).toContain(
      'routine must be a valid routine id when training is true',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects the retired routine ids', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();
    await handler(
      createRequest({
        body: { ...validBody, answers: { ...validBody.answers, routine: 'upper-body' } },
      }),
      mock.res,
    );

    expect(mock.statusCode).toBe(400);
    expect(mock.body).toMatchObject({ ok: false, error: 'invalid_answers' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 503 when the webhook is not configured', async () => {
    vi.stubEnv('N8N_WEBHOOK_URL', '');
    const fetchMock = mockFetchOk();
    const mock = createResponse();

    await handler(createRequest(), mock.res);

    expect(mock.statusCode).toBe(503);
    expect(mock.body).toEqual({ ok: false, error: 'not_configured' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mock.headers['cache-control']).toBe('no-store');
  });

  it('forwards exactly the four n8n fields and returns 200', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();

    await handler(createRequest(), mock.res);

    expect(mock.statusCode).toBe(200);
    expect(mock.body).toEqual({
      ok: true,
      delivered: true,
      submissionId: 'sub-12345678',
    });
    expect(mock.headers['cache-control']).toBe('no-store');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(WEBHOOK_URL);
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({
      'Content-Type': 'application/json',
      'X-Forcata-Event': 'forcata.date.confirmed',
    });
    expect(init.headers).not.toHaveProperty('x-forcata-secret');

    const forwarded = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(forwarded).toEqual({
      fecha_hora: '2026-12-18 7:30 p. m.',
      comida: 'Pizza',
      entrena: 'Si',
      rutina: 'Upper Body A',
    });
    expect(Object.keys(forwarded)).toEqual(['fecha_hora', 'comida', 'entrena', 'rutina']);
  });

  it('formats morning times with a. m. in fecha_hora', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();

    await handler(
      createRequest({
        body: {
          ...validBody,
          answers: { ...validBody.answers, time: '09:05' },
        },
      }),
      mock.res,
    );

    expect(mock.statusCode).toBe(200);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toMatchObject({
      fecha_hora: '2026-12-18 9:05 a. m.',
    });
  });

  it('forwards the optional shared secret header', async () => {
    vi.stubEnv('N8N_WEBHOOK_SECRET', 'super-secret-value');
    const fetchMock = mockFetchOk();
    const mock = createResponse();

    await handler(createRequest(), mock.res);

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).toMatchObject({ 'x-forcata-secret': 'super-secret-value' });
  });

  it('replaces an invalid submission id and sends the direct-to-date n8n payload', async () => {
    const fetchMock = mockFetchOk();
    const mock = createResponse();

    await handler(
      createRequest({
        body: {
          version: 1,
          submissionId: 'bad id',
          answers: {
            confirmed: true,
            date: '2026-12-18',
            time: '19:30',
            food: 'sushi',
            training: false,
            routine: null,
            ignored: 'field',
          },
        },
      }),
      mock.res,
    );

    expect(mock.statusCode).toBe(200);
    const responseBody = mock.body as { submissionId: string };
    expect(responseBody.submissionId).toMatch(/^[A-Za-z0-9][A-Za-z0-9_-]{7,63}$/);

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const forwarded = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(forwarded).toEqual({
      fecha_hora: '2026-12-18 7:30 p. m.',
      comida: 'Sushi',
      entrena: 'No',
      rutina: 'Ninguna',
    });
  });

  it('returns 502 when n8n responds with an error and never logs the URL', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500 })));
    const mock = createResponse();

    await handler(createRequest(), mock.res);

    expect(mock.statusCode).toBe(502);
    expect(mock.body).toEqual({ ok: false, error: 'upstream_error' });
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).not.toContain(WEBHOOK_URL);
    expect(logged).not.toContain('super-secret');
  });

  it('returns 502 when n8n is unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw Object.assign(new Error('timed out'), { name: 'AbortError' });
      }),
    );
    const mock = createResponse();

    await handler(createRequest(), mock.res);

    expect(mock.statusCode).toBe(502);
    expect(mock.body).toEqual({ ok: false, error: 'upstream_unreachable' });
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).not.toContain(WEBHOOK_URL);
  });
});
