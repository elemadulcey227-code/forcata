# Plan 001 — ForCata Date Invitation

## Stack

| Concern | Choice |
|---------|--------|
| UI | React 19 + TypeScript 6.0 (pinned for `typescript-eslint` compatibility) + Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`, tokens in `src/index.css`) |
| Motion | `motion/react` (Motion) |
| Fonts | `@fontsource-variable/fraunces`, `@fontsource-variable/plus-jakarta-sans` |
| Tests | Vitest 5, Testing Library, jsdom, user-event — 72 tests |
| Backend | Self-contained Vercel Function at `api/notify.ts` (Node 24) |
| Automation | n8n Webhook → Telegram |
| Hosting | Vercel project `emma-18ba/forcata` → https://forcata.vercel.app |

## System context

```text
Cata's browser (React SPA)
  │  completed DateAnswers + submissionId
  ▼
POST /api/notify  (self-contained Vercel Function)
  │  validates, builds 4-field n8n JSON
  │  POST JSON (+ optional x-forcata-secret)
  ▼
n8n Webhook (production URL)
  │
  ▼
Telegram node ──► Emmanuel's Telegram chat
```

The browser never sees the n8n URL. If the call fails, `AppointmentNotifier` keeps the payload in `localStorage` (`forcata.outbox.v1`) and flushes it on the next app load or `online` event. Each payload carries a `submissionId`.

## Layer map

```text
api/notify.ts                         Self-contained function: validation mirror, 4-field n8n payload, fetch to n8n
automation/n8n-telegram-summary.json  Importable n8n workflow
src/
  domain/
    catalog.ts                        Food options (no notes), four A/B routines, CC La Central
    appointment.ts                    Types, labels, formatting, AppointmentResponse
    evasion.ts                        EvasionEngine geometry
  application/
    notifier.ts                       HttpNotificationTransport, AppointmentNotifier
  components/
    LetterModal.tsx                   Envelope + original letter modal, portaled above the evader
    TimePicker.tsx                    Compact Apple-style time row: native hour/minute/period selects
    ui/                               Button, Logo, BackgroundDecor, motion helpers, CelebrationConfetti
    icons/                            HeartIcons, FoodArt, InvitationHeart, RoutineIcon
    screens/                          InviteScreen, ConfirmScreen, ScheduleScreen, FoodScreen,
                                      RoutinePickerScreen, RoutineScreen, FinalScreen
    EvaderButton.tsx                  Portal-based evasive No button + placeholder
    TrainingPromptModal.tsx           Accessible compact dialog with focus trap
    RoutineCard.tsx                   Horizontal routine picker card
    ExerciseItem.tsx                  Compact accordion + completion toggle
  hooks/useDialogFocus.ts             Focus trap, Esc, body scroll lock, focus restore
  App.tsx                             State machine, draft state, notification trigger, scroll reset
  main.tsx / index.css                Fonts, root, Tailwind theme + base styles
tests/                                Domain, evasion, notifier, API, flow suites
specs/001-forcata-date/               SDD spec, plan, tasks
DESIGN.md / AGENTS.md / README.md     Design system, contributor guide, setup
```

## Domain model

### Draft state (React)

```ts
type Screen = 'invite' | 'confirm' | 'schedule' | 'food' | 'routinePicker' | 'routine' | 'final';

interface Draft {
  confirmed: boolean;
  date: string;              // YYYY-MM-DD
  time: string;              // HH:mm
  food: FoodId | null;
  training: boolean | null;
  routine: RoutineId | null;
}
```

### Validated value object

```ts
type RoutineId = 'upper-body-a' | 'upper-body-b' | 'lower-body-a' | 'lower-body-b';

interface DateAnswers {
  confirmed: true;
  date: string;              // YYYY-MM-DD
  time: string;              // HH:mm
  food: 'pizza' | 'sushi' | 'burgers' | 'tacos' | 'tipico';
  training: boolean;
  routine: RoutineId | null;
}
```

`AppointmentResponse.from(raw)` enforces every invariant and exposes `answers`, `summary`, and `toWebhookPayload()` returning the four-field n8n JSON. Formatting helpers for the UI summary are deterministic (UTC-noon calendar math for the Spanish long date, manual 12-hour time with `a. m.` / `p. m.`).

The Vercel Function `api/notify.ts` intentionally keeps a self-contained mirror of these rules instead of importing from `src/`. Vercel compiles the function entry alone; an import from `src/domain/appointment` was left extensionless and failed at runtime with `ERR_MODULE_NOT_FOUND`. Domain and API tests guard both sides; keep them in sync when labels, routine ids, validation, or payload mapping change.

### Catalog

`RoutineCatalog` is a read-only class exposing `all()`, `get(id)`, `has(id)`.

- `FOOD_OPTIONS`: id, label, accent token only (no descriptions/notes).
- `LOCATION_NAME = 'CC La Central'`.
- Routines, in picker order:
  1. `upper-body-a` — **Upper Body A** / Torso completo / lilac / dumbbell / 9 exercises, no warmup.
  2. `upper-body-b` — **Upper Body B** / Torso completo / sky / biceps / 10 exercises, no warmup.
  3. `lower-body-a` — **Lower Body A** / Cuádriceps + glúteo / peach / footprints / warmup + 5 exercises.
  4. `lower-body-b` — **Lower Body B** / Femoral + glúteo / mint / flame / warmup + 6 exercises.
- Each routine has optional warmup lines and ordered exercises with `id`, `name`, `setsReps`, `rest`, `technique`. Routine descriptions were removed; the picker uses name, subtitle, and count line.

### EvasionEngine & EvaderButton

`EvasionEngine` options: `triggerRadius: 8`, `escapeDistance: 250`, `margin: 20`, `avoidGap: 12`.

- `isThreat(pointer, button)` is true only when the pointer is inside the button rect or within 8 px of its edge. Because Sí and No are separated by 12–16 px, hovering Sí never triggers No.
- `escape({ pointer, button, viewport, avoid })` builds candidates around the away-from-pointer direction; prefers the smallest angle that is unblocked, inside viewport margins, and centers the button ≥ 212.5 px from the pointer; otherwise picks the farthest valid candidate. `avoid` contains the Sí button rect (inflated by 12 px).

`EvaderButton`:

- Renders an invisible placeholder with the exact `md` button classes in the layout and portals the real fixed button to `document.body` using the measured rect. Both Sí and No share `min-w-[8.5rem] sm:min-w-[10rem]` and identical `md` metrics; measured desktop 160 × 56, mobile 136 × 52.
- Listens to window `pointermove`; triggers only when `isThreat` is true against the target rect. Movement animates with a 0.65 s tween `cubic-bezier(0.45, 0, 0.25, 1)` for a gentle start/stop. Pointer-triggered retargets are rate-limited to 320 ms; `pointerdown`, `click`, `focus`, Enter, and Space force a retarget (same smooth tween) and never call `onYes`.
- Syncs geometry on layout, resize, visual viewport, `ResizeObserver`, and `document.fonts.ready`; if already evaded, re-clamps into the new viewport.
- Tracks dodge count; `InviteScreen` shows one caption after the first dodge: "El “No” se escapa solito."

## State machine

```text
invite ──Sí──► confirm ──Obvio sí──► schedule ──valid──► food
                                                           │ continue
                                                           ▼
                                              trainingPrompt (modal)
                                              │ no                     │ yes
                                              ▼                        ▼
                                            final ◄── Confirmar ── routine ◄── routinePicker
                                              │        plan          │              │ Volver
                                              │                      │              ▼
                                              │                     food (reset training)
                                              ▼
                                       notify exactly once
```

- Screens: invitation (two-column), confirmation (wide card), date (split card), food (five compact cards), modal, routine picker (2 × 2), routine detail (sticky sidebar + list), final (two-column).
- Handlers: `finish(training, routine)` builds raw answers from draft, validates via `AppointmentResponse.from()`, stores summary, sets screen `final`, sets delivery status `sending`, then calls `notifier.notify(answers)`.
- `useEffect` on `screen` calls `window.scrollTo({ top: 0, left: 0, behavior: 'auto' })` so long picker/routine scroll positions never carry into the next screen.
- `TrainingPromptModal` is an accessible dialog with focus trap, initial focus on the primary button, Esc to close back to food, and no backdrop dismissal.

## Notification layer

- `HttpNotificationTransport` POSTs to `/api/notify` with a 9 s AbortController timeout; non-2xx responses throw `NotificationHttpError(status)` with `retryable = status >= 500 || 408 || 429`.
- `AppointmentNotifier` wraps transport + storage. `notify(answers)` creates a UUID submission, appends to the outbox (`forcata.outbox.v1`), persists, then flushes. Flush drains sequentially: on success it removes the entry and continues; on a retryable failure it increments attempts, keeps the entry, and returns `'queued'`; on a non-retryable 4xx it discards the rejected entry and continues with the next one. This prevents a stale legacy outbox entry (e.g., an old routine id) from blocking newer page submissions. It re-reads storage after each send and reuses an in-flight promise.
- `createNotifier()` is the browser singleton; `App` flushes on mount and on `online`. Storage failures fall back to an in-memory queue.
- Delivery states shown on final: `sending` → "Avisándole a Emmanuel…"; `sent` → "Emmanuel ya sabe que vas 💌"; `queued` → "Tu respuesta quedó guardada para enviarla en un momentico."

## API contract

### Request

`POST /api/notify` · JSON body ≤ 8 KB serialized.

```json
{
  "version": 1,
  "submissionId": "0b9e0dd8-8a0e-4a8e-8d1e-9a7e0a0d1b2c",
  "answers": {
    "confirmed": true,
    "date": "2026-12-18",
    "time": "19:30",
    "food": "pizza",
    "training": true,
    "routine": "upper-body-a"
  }
}
```

- Missing/invalid `submissionId` is replaced server-side; a valid one is preserved.
- Unknown fields are ignored; only normalized validated fields are forwarded.

### Responses

| Status | Body | Meaning |
|--------|------|---------|
| 200 | `{ ok: true, delivered: true, submissionId }` | n8n accepted the payload |
| 400 | `{ ok: false, error: "invalid_request" \| "invalid_answers", issues? }` | Bad shape or invariant violation (retired routine ids included) |
| 405 | `{ ok: false, error: "method_not_allowed" }` | Non-POST (with `Allow: POST`) |
| 413 | `{ ok: false, error: "payload_too_large" }` | Serialized body > 8 KB |
| 502 | `{ ok: false, error: "upstream_error" \| "upstream_unreachable" }` | n8n non-2xx or timeout/unreachable (8 s) |
| 503 | `{ ok: false, error: "not_configured" }` | `N8N_WEBHOOK_URL` missing |

All responses use `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`. Server logs strip URL and secret.

### Upstream payload (to n8n)

`POST /api/notify` forwards exactly these four keys (no envelope, no extras):

```json
{
  "fecha_hora": "2026-12-18 7:30 p. m.",
  "comida": "Pizza",
  "entrena": "Si",
  "rutina": "Upper Body A"
}
```

| Field | Mapping |
|-------|---------|
| `fecha_hora` | `${date} ${formatTimeLabel(time)}` in `YYYY-MM-DD h:mm a. m.` / `p. m.` format (explicit AM/PM marker) |
| `comida` | selected food label (`Pizza`, `Sushi`, `Burgers`, `Tacos`, `Típico`) |
| `entrena` | `"Si"` when training was chosen, `"No"` otherwise |
| `rutina` | routine name (`Upper Body A/B`, `Lower Body A/B`); `"Ninguna"` when `entrena` is `"No"` |

Headers: `Content-Type: application/json`, `X-Forcata-Event: forcata.date.confirmed`, optional `x-forcata-secret`.

## n8n workflow

`automation/n8n-telegram-summary.json` contains:

1. **Webhook ForCata** (`n8n-nodes-base.webhook`, v2, POST, path `forcata-cita`, response mode `lastNode`, no response body).
2. **Enviar resumen por Telegram** (`n8n-nodes-base.telegram`, v1.2, resource `message`, operation `sendMessage`, numeric `chatId`, expression text building a Markdown summary from `fecha_hora`, `comida`, `entrena`, `rutina`, `additionalFields.parse_mode: "Markdown"`, `appendAttribution: false`).

Node type versions are intentionally conservative (Webhook v2 / Telegram v1.2) so the JSON imports on older n8n instances; v2.3/v1.3 caused friction on some installs. The live n8n Cloud workflow expects the four-field JSON at its Production webhook and sends the Telegram message. Setup: n8n Production webhook stored in Vercel as `N8N_WEBHOOK_URL` (Production, hidden secret); Telegram API credential lives in n8n.

## Vercel configuration

- `vercel.json`: framework `vite`, build `pnpm run build`, output `dist`, function `api/notify.ts` maxDuration 15. Package manager: pnpm 10 (`packageManager: pnpm@10.33.4`, `pnpm-lock.yaml`; Vercel auto-detects pnpm).
- `package.json` `engines.node`: `24.x`; project setting patched to `24.x` (initially auto-detected as invalid `26.x`).
- Production URL: https://forcata.vercel.app. `N8N_WEBHOOK_URL` is configured in Production; end-to-end test returned `200 { ok: true, delivered: true }`.
- `.env.example` documents variables; `.env*` and `.vercel/` are ignored.

## Security and privacy

- Public endpoint validates method, size, shape, and invariants before forwarding. Raw client strings never reach n8n.
- 8 KB request cap. Webhook URL stays server-side; optional shared-secret header.
- `noindex, nofollow` + `robots.txt` disallow; no analytics/cookies.
- Secrets are never printed in logs or committed.

## Testing strategy

| Level | Tool | Coverage |
|-------|------|----------|
| Domain unit | Vitest (node) | Formatting, all validation failures incl. retired routine ids, four-field n8n payload mapping with a. m./p. m. markers, catalog counts/copy for 4 routines, evasion geometry & threat radius |
| Application unit | Vitest (node) | Send/clear, queue persistence, failed retry, single-flight + concurrent enqueue, storage failures, HTTP transport |
| API unit | Vitest (node) | 405/400/413/502/503/200, exact four-field payload forwarding, secret header, retired routine rejection, direct branch (`No` + `Ninguna`), malformed-body 400, no URL leakage |
| Flow | Vitest jsdom + RTL + user-event | Removed copy absent, No cannot advance, gradual caption, date validation + compact native time selects (default 7:00 p. m., live preview), disabled food CTA, direct and training branches, Esc modal, routine A/B flow, final title/location + no subtitle, queued delivery fallback |
| Build | Typecheck, ESLint, Vite build | Type safety, lint, production bundle |
| Browser QA | Headless Chrome via Playwright (manual QA script, not a repo dependency) | Desktop 1440×900, mobile 360×780 and 360×640; initial Sí/No same size & row; hovering Sí does not move No; 9–15 distinct dodge positions over a gradual glide; touch tap dodge; screenshots reviewed; scroll reset; no horizontal overflow |
| Production | Deployed URL + real n8n | End-to-end POSTs returned `200 { ok: true, delivered: true }`; second test with 19:30 sends `2026-12-20 7:30 p. m.` to Telegram; receipt to be confirmed by Emmanuel |

## Risks and mitigations

| Risk | Mitigation |
|------|------------|
| Evader feels jumpy or moves while aiming at Sí | Trigger only within 8 px of No; 0.65 s ease-in-out tween, 320 ms pointer cooldown; hover-Sí QA assertion; click/pointerdown never advance |
| Vercel function bundling | API fully self-contained; tests mirror domain; production 400/405/503 paths verified |
| Node version invalid | `engines.node: 24.x` + project setting patched to 24.x |
| Vercel function can't reach n8n | 8 s timeout, 502, browser outbox retry; production E2E returned 200 after `N8N_WEBHOOK_URL` was set |
| n8n workflow version mismatch | Bundled JSON uses Webhook v2 and Telegram v1.2, both supported since n8n 1.70 (and still in 2.x); live workflow is already configured in n8n Cloud |
| n8n webhook URL/Telegram not receiving | `N8N_WEBHOOK_URL` stored as Production secret in Vercel; `/api/notify` returns 502 with a non-secret log on n8n failure; 503 if the variable is ever removed |
| Scroll position carries into next screen | `useEffect` resets `window.scrollTo(0,0)` on every screen change; QA verifies scrollY 0 after routine and final |
| Timezone shifts date | Explicit UTC-noon calendar math; local "today" for input min only |
| Long routine content overwhelms | Sticky sidebar + compact accordions, first open, optional checklist, warmup panel, small type |
