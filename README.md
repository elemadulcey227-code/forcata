# ForCata

A single-page, Spanish-language date invitation for Cata. The visit opens with an animated pink envelope holding a personal letter; once she opens it, the invitation flow begins. It pairs a polished, mobile-first React experience with a small server-side notification pipeline: when Cata reaches the final plan, the app sends the answers to a Vercel Function, which forwards a compact four-field payload to n8n, which sends the summary to Telegram.

**Live:** [forcata.vercel.app](https://forcata.vercel.app)

**Stack:** React 19 · TypeScript 6 · Vite 8 · Tailwind CSS v4 · Motion · pnpm 10 · Vercel Functions · n8n → Telegram

---

## Table of contents

- [The experience](#the-experience)
- [Architecture](#architecture)
- [n8n + Telegram contract](#n8n--telegram-contract)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Testing and QA](#testing-and-qa)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Security and credentials](#security-and-credentials)
- [Documentation](#documentation)
- [Troubleshooting](#troubleshooting)

---

## The experience

| Step | Screen | What happens |
|------|--------|--------------|
| 0 | **The letter** | On entry, a modal over the blurred site shows a pink envelope sealed with a heart and labeled "Para Catalina · Toca para abrir". Tapping it lifts the flap, then reveals the original letter on a cream paper card (scrollable, with a "Para Catalina" header, close button, and "Abrir la invitación" CTA). The signature reads simply "Emmanuel". Esc or the inline `https://forcata.vercel.app/` link also closes it. |
| 1 | **Invitation** | "¿Te gustaría salir conmigo?" with a heart **Sí** and a broken-heart **No**. Both start side by side at the same size. Hovering Sí does nothing; when the pointer reaches No, taps it, focuses it, or tries to activate it, No glides away smoothly and never advances the flow. After the first dodge: "El “No” se escapa solito." |
| 2 | **Confirmation** | 😭, "¿De verdad dijiste que sí?", and a centered **Obvio sí** button. |
| 3 | **Schedule** | "¿Cuándo tienes tiempo libre?" - "Tú eliges el día y la hora; yo me encargo del resto." A centered custom date field showing a compact Spanish date (`19 dic 2026`) over a transparent native date input for the OS picker, plus one compact Apple-Calendar-style time row (hour `1–12`, minutes every 5, `a. m./p. m.`) prefilled at `7:00 p. m.`, with live preview. |
| 4 | **Food** | "¿Qué vamos a comer?" — "Tú eliges; yo invito." Five colored SVG illustrations only: Pizza, Sushi, Burgers, Tacos, Típico. CTA stays disabled until a choice is made. |
| 5 | **Training** | Compact modal "¿Entrenamos primero?" with **Sí, entrenamos primero** or **No, directo a la cita**. |
| 5a | **Routine picker** | "¿Qué vamos a entrenar?" — "Elige una rutina; yo me adapto." Four A/B routines: **Upper Body A** (Torso completo, 9 exercises), **Upper Body B** (Torso completo, 10 exercises), **Lower Body A** (Cuádriceps + glúteo, warmup + 5), **Lower Body B** (Femoral + glúteo, warmup + 6). |
| 5b | **Routine detail** | Sticky sidebar + compact accordion list. Every exercise shows sets/reps, rest, and technique; exercises can be checked off (optional). CTA: **Confirmar plan**. |
| 6 | **Final plan** | "Me alegra que hayas dicho que sí", **Nos vemos en el CC La Central**, chosen date/time, food, plan recap, quiet delivery status, and a gentle confetti drift. Once delivery succeeds, the status reads **"Ahora puedes hablar con Emmanuel 💌"** and a WhatsApp pill button opens `https://wa.me/dulceyemmanuel?s=p` in a new tab. |

Other details:

- The letter modal is portaled to `document.body` at `z-[90]` so the evader "No" button (also portaled, `z-[60]`) can never paint above it. Focus is trapped, Esc closes, and the body does not scroll behind the overlay.
- The evader is **inert while the letter is open** (its portal is not rendered and its pointer listener is off) and resets to its home slot beside Sí when the letter closes. On touch devices, scrolling or swiping near No does not move it; it only reacts to an actual press/tap on No. Mouse proximity (within 8 px) still triggers the glide on desktop.
- The WhatsApp CTA appears only after the notification is delivered (`sent`); while `sending` or `queued` the final screen shows only the delivery status line. The link uses `target="_blank"` with `rel="noopener noreferrer"`.
- Copy is Spanish (warm, neutral Colombian Spanish); identifiers and docs are English.
- No step guide, progress bar, filler subtitles, or food descriptions.
- Desktop uses horizontal layouts; mobile stacks cleanly down to 320 px.
- Motion respects `prefers-reduced-motion`; every interaction still works without animation.
- Scroll resets to the top on every screen change.
- `noindex, nofollow` and `robots.txt` keep the invite out of search engines.

---

## Architecture

```text
Cata's browser
  React SPA (Vite build, static assets, local fonts)
  │
  │  POST /api/notify
  │  { version: 1, submissionId, answers: { confirmed, date, time, food, training, routine } }
  ▼
Vercel Function — api/notify.ts
  │  validates envelope + answers (self-contained mirror of domain rules)
  │  maps answers → four-field n8n payload
  │  POST JSON (+ optional x-forcata-secret)
  ▼
n8n Production Webhook
  │  builds the Telegram message
  ▼
Telegram Bot API ──► Emmanuel's Telegram chat
```

- The browser never sees the n8n webhook URL or any bot token.
- The notification fires automatically when the final plan screen opens.
- A local outbox (`localStorage` key `forcata.outbox.v1`) covers network/5xx failures and retries on mount and on the browser `online` event.
- Permanently rejected submissions (`4xx` from `/api/notify`, except `408`/`429`) are discarded so a stale legacy entry can never block newer ones. Retryable failures (`5xx`, network errors, timeouts, `408`, `429`) stay queued.

### `/api/notify` responses

| Status | Body | Meaning |
|--------|------|---------|
| `200` | `{ ok: true, delivered: true, submissionId }` | n8n accepted the payload |
| `400` | `{ ok: false, error: "invalid_request" \| "invalid_answers", issues? }` | Malformed envelope, unavailable body, or invalid answers |
| `405` | `{ ok: false, error: "method_not_allowed" }` | Non-POST (includes `Allow: POST`) |
| `413` | `{ ok: false, error: "payload_too_large" }` | Serialized body over 8 KB |
| `502` | `{ ok: false, error: "upstream_error" \| "upstream_unreachable" }` | n8n rejected the call or was unreachable within 8 s |
| `503` | `{ ok: false, error: "not_configured" }` | `N8N_WEBHOOK_URL` is missing |

Rejected requests log a safe reason in Vercel logs (never the webhook URL, tokens, or raw answers).

---

## n8n + Telegram contract

### Browser → `/api/notify`

```json
{
  "version": 1,
  "submissionId": "0b9e0dd8-8a0e-4a8e-8d1e-9a7e0a0d1b2c",
  "answers": {
    "confirmed": true,
    "date": "2026-12-20",
    "time": "19:30",
    "food": "tipico",
    "training": true,
    "routine": "upper-body-a"
  }
}
```

Allowed values: `food` ∈ `pizza | sushi | burgers | tacos | tipico`; `routine` ∈ `upper-body-a | upper-body-b | lower-body-a | lower-body-b` when `training` is `true`, otherwise `null`.

### `/api/notify` → n8n

The Function forwards **exactly four keys**, ready for the n8n workflow:

```json
{
  "fecha_hora": "2026-12-20 7:30 p. m.",
  "comida": "Pizza",
  "entrena": "Si",
  "rutina": "Upper Body A"
}
```

| Field | Mapping |
|-------|---------|
| `fecha_hora` | Date `YYYY-MM-DD` + Spanish 12-hour time with explicit marker: `h:mm a. m.` or `h:mm p. m.` (e.g. `2026-12-20 10:00 a. m.`, `2026-12-20 7:30 p. m.`) |
| `comida` | Selected label: `Pizza`, `Sushi`, `Burgers`, `Tacos`, `Típico` |
| `entrena` | `"Si"` or `"No"` |
| `rutina` | `Upper Body A`, `Upper Body B`, `Lower Body A`, `Lower Body B`, or `"Ninguna"` when `entrena` is `"No"` |

Headers: `Content-Type: application/json`, `X-Forcata-Event: forcata.date.confirmed`, optional `x-forcata-secret` when `N8N_WEBHOOK_SECRET` is set.

### Telegram message

The live n8n Cloud workflow formats the Telegram summary from those four fields. Expected content shape:

```text
Cata dijo que SÍ

Fecha y hora: 2026-12-20 7:30 p. m.
Comida: Pizza
Entrena: Si
Rutina: Upper Body A
```

### Bundled workflow

`automation/n8n-telegram-summary.json` is an optional importable workflow that matches this contract:

1. **Webhook ForCata** — `n8n-nodes-base.webhook` v2, `POST /forcata-cita`, responds after the last node with no body.
2. **Enviar resumen por Telegram** — `n8n-nodes-base.telegram` v1.2, Send Message; `chatId` placeholder `REEMPLAZA_CON_TU_CHAT_ID`; expression builds the Markdown summary from `fecha_hora`, `comida`, `entrena`, `rutina`; n8n attribution off.

To use the bundled workflow from scratch:

1. In Telegram, create a bot with [@BotFather](https://t.me/BotFather) (`/newbot`) and copy the token.
2. Start a chat with the bot, then get your numeric chat ID from [@userinfobot](https://t.me/userinfobot).
3. Import the JSON in n8n, open the Telegram node, create a **Telegram API** credential with the bot token, and replace `REEMPLAZA_CON_TU_CHAT_ID` with your chat ID.
4. Activate the workflow and copy its **Production URL**.
5. Store that URL in Vercel as `N8N_WEBHOOK_URL` (Production) and redeploy.

Node type versions are kept conservative (Webhook v2 / Telegram v1.2) so the file imports cleanly across n8n versions.

---

## Tech stack

| Concern | Choice |
|---------|--------|
| UI | React 19, TypeScript 6 (strict), Vite 8 |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite`, tokens in `src/index.css` |
| Motion | `motion/react` (`AnimatePresence`, layout/tween animations, `MotionConfig reducedMotion="user"`) |
| Type | Fraunces Variable (display) + Plus Jakarta Sans Variable (UI), bundled with Fontsource |
| Icons | Lucide React + custom SVG illustrations for food, hearts, and the invitation |
| Domain | Pure TypeScript classes: `AppointmentResponse`, `RoutineCatalog`, `EvasionEngine` |
| Client state | React hooks + a screen state machine in `src/App.tsx` |
| Backend | Self-contained Vercel Node Function (`api/notify.ts`, Node 24) |
| Automation | n8n Webhook → Telegram |
| Tests | Vitest 5, Testing Library, jsdom, user-event — 72 tests |
| Package manager | pnpm 10 (`packageManager: pnpm@10.33.4`, `pnpm-lock.yaml`) |

---

## Getting started

### Requirements

- Node.js 24.x (`engines.node` and Vercel project setting)
- pnpm 10.x (`corepack enable` or install pnpm globally)

### Commands

```bash
pnpm install
pnpm dev           # Vite dev server at http://localhost:5173
pnpm test          # 72 Vitest tests
pnpm lint
pnpm typecheck
pnpm build
pnpm verify        # lint + typecheck + test + build
```

`pnpm dev` serves the static app only; `/api/notify` is not available under plain Vite. The final screen still works and shows the queued delivery note. Use `vercel dev` for local serverless work, or test the handler directly through Vitest.

### Environment variables

Copy `.env.example` to `.env.local` for serverless development.

| Variable | Where | Required | Purpose |
|----------|-------|----------|---------|
| `N8N_WEBHOOK_URL` | Vercel server-side | Yes for delivery | n8n Production webhook that receives the four-field payload |
| `N8N_WEBHOOK_SECRET` | Vercel server-side | No | Forwarded as `x-forcata-secret`; validate it in n8n if used |

Never prefix these with `VITE_`. Only `api/notify.ts` reads them.

---

## Testing and QA

`pnpm verify` is the single quality gate: ESLint, `tsc --noEmit`, Vitest (72 tests), and the production Vite build.

| Suite | Environment | Coverage |
|-------|-------------|----------|
| `tests/appointment.test.ts` | node | Spanish date/time formatting, all validation failures, retired routine ids, four-field n8n mapping incl. `a. m.`/`p. m.`/midnight/noon, exact routine catalog copy and counts, food labels |
| `tests/evasion.test.ts` | node | Threat radius, viewport clamping, avoid-Sí logic, corner/tiny-viewport escapes |
| `tests/notifier.test.ts` | node | Outbox send/clear, retryable failures, concurrent enqueue, storage fallback, retryable vs non-retryable HTTP classification, discard-and-continue |
| `tests/api-notify.test.ts` | node | 405/400/413/502/503/200, exact four-field forwarding, morning/evening time markers, secret header, retired routine rejection, malformed body handling, no URL leakage in logs |
| `tests/flow.test.tsx` | jsdom | Opening envelope modal + full original letter text + signature; both end-to-end branches (direct and training), No never advances, removed copy absent, schedule validation + live preview, disabled food CTA, modal focus/Esc, A/B routines incl. Upper Body B, final copy, success message + WhatsApp link (`href`, `target`, `rel`) shown only when sent, queued fallback |

Manual browser QA performed during development (temporary headless-Chrome scripts, not committed): desktop 1440×900, mobile 360×780 and 320×640; initial Sí/No size and row check; hover-Sí does not move No; gradual No glide; touch dodge; compact time selects; no horizontal overflow; scroll reset; date input bounded inside the card; final flow against the real n8n webhook and a simulated stale outbox entry.

---

## Project structure

```text
.
├─ api/
│  └─ notify.ts                        Vercel Function: validate → four-field n8n payload
├─ automation/
│  └─ n8n-telegram-summary.json        Importable n8n workflow (Webhook → Telegram)
├─ public/
│  ├─ favicon.svg
│  └─ robots.txt                       Disallow all crawlers
├─ specs/001-forcata-date/
│  ├─ spec.md                          SDD specification and acceptance criteria
│  ├─ plan.md                          Architecture, contracts, testing, risks
│  └─ tasks.md                         Implementation + verification checklist
├─ src/
│  ├─ domain/
│  │  ├─ appointment.ts                DateAnswers, summaries, AppointmentResponse
│  │  ├─ catalog.ts                    Foods + four A/B routines + CC La Central
│  │  └─ evasion.ts                    EvasionEngine geometry
│  ├─ application/
│  │  └─ notifier.ts                   HttpNotificationTransport + persistent outbox
│  ├─ components/
│  │  ├─ screens/                      Invite, Confirm, Schedule, Food, RoutinePicker, Routine, Final
│  │  ├─ icons/                        Heart, FoodArt, InvitationHeart, RoutineIcon
│  │  ├─ ui/                           Button, Logo, BackgroundDecor, motion, CelebrationConfetti
│  │  ├─ TimePicker.tsx                Compact native-select time row
│  │  ├─ LetterModal.tsx               Animated envelope + original letter modal
│  │  ├─ TrainingPromptModal.tsx       Accessible dialog
│  │  ├─ RoutineCard.tsx               Horizontal routine card
│  │  ├─ ExerciseItem.tsx              Accordion + completion toggle
│  │  └─ EvaderButton.tsx              Portal-based evasive No button
│  ├─ hooks/useDialogFocus.ts          Focus trap, Esc, scroll lock, focus restore
│  ├─ App.tsx                          Screen state machine + scroll reset
│  ├─ index.css                        Tailwind theme, base styles, mobile date-input fixes
│  └─ main.tsx                         Fonts + React root
├─ tests/                              Vitest suites + setup
├─ AGENTS.md                           Contributor / agent guide
├─ DESIGN.md                           Design system, motion, screen blueprints
├─ README.md
├─ eslint.config.js
├─ tsconfig.json
├─ vite.config.ts / vitest.config.ts
├─ vercel.json                         Vite preset + function config
└─ package.json / pnpm-lock.yaml
```

`api/notify.ts` is intentionally self-contained: Vercel compiles the function entry alone and does not bundle imports from `src/`. Its validation rules, labels, routine ids, and four-field mapping mirror `src/domain/appointment.ts`; both sides are covered by tests. Keep them in sync when changing the contract.

---

## Deployment

- **Vercel project:** `emma-18ba/forcata`
- **Production:** [forcata.vercel.app](https://forcata.vercel.app)
- **Build:** `pnpm run build` → `dist/`; Vercel installs with pnpm from `pnpm-lock.yaml` + `packageManager`.
- **Function:** `api/notify.ts`, Node.js 24, max duration 15 s.
- **Runtime env:** `N8N_WEBHOOK_URL` is stored as a hidden Production secret in Vercel; `N8N_WEBHOOK_SECRET` is optional.

```bash
vercel --prod --yes
vercel env add N8N_WEBHOOK_URL production
```

No Git integration is required for the current flow; deployments are created from the local repository with the Vercel CLI.

---

## Security and credentials

- **No secrets in Git.** `.env`, `.env.*` (except `.env.example`), `*.local`, `.vercel/`, `.npmrc`, `.n8n/`, `secrets/`, private keys, and service-account files are ignored by `.gitignore`.
- **No secrets in the client.** The n8n webhook URL and optional shared secret live only in server-side Vercel env vars; only `api/notify.ts` reads them.
- **Sanitized workflow artifact.** `automation/n8n-telegram-summary.json` ships with a chat ID placeholder, not a real Telegram ID or bot token. The public `wa.me` contact link is the only personal handle in the client bundle and contains no secret.
- **Validated upstream payload.** The Function accepts only the expected envelope and invariants, builds the forwarded JSON exclusively from validated, controlled values, caps request bodies at 8 KB, and never logs the webhook URL or secret.
- **No tracking.** No analytics, cookies, or third-party runtime requests; fonts are bundled locally; search engines are blocked with `noindex` and `robots.txt`.
- **Abuse surface.** The endpoint is same-origin by usage, rate-limited only by Vercel defaults, and can forward nothing except a valid appointment summary to the fixed workflow.

Before committing or sharing the repo, confirm:

```bash
git status --short          # no .env.local, .vercel/, or secret files
git grep -nE "bot[0-9]+:|api\\.telegram\\.org/bot|n8n\\.cloud/webhook" -- . ':!pnpm-lock.yaml'   # no live tokens or webhook URLs
```

If a credential ever leaks, rotate the Telegram bot token via @BotFather, replace the Vercel env secret, and redeploy.

---

## Documentation

| Document | Purpose |
|----------|---------|
| [`specs/001-forcata-date/spec.md`](specs/001-forcata-date/spec.md) | Product requirements, invariants, exact routine copy, acceptance criteria |
| [`specs/001-forcata-date/plan.md`](specs/001-forcata-date/plan.md) | Architecture, API contract, evasion engine, outbox design, testing, risks |
| [`specs/001-forcata-date/tasks.md`](specs/001-forcata-date/tasks.md) | Implementation and verification checklist |
| [`DESIGN.md`](DESIGN.md) | Palette, typography, motion, layout system, screen blueprints, accessibility |
| [`AGENTS.md`](AGENTS.md) | Contributor / agent conventions, architecture map, definition of done |

Behavior changes start in `spec.md`, then flow through code, tests, and `DESIGN.md`.

---

## Troubleshooting

| Symptom | Check |
|---------|-------|
| Final screen shows "Tu respuesta quedó guardada..." | Open DevTools → Network for `/api/notify`; a `5xx`/network failure is retryable, an old stale queue entry is now auto-discarded on the next attempt. Refresh and retry. |
| `/api/notify` returns `503 not_configured` | `N8N_WEBHOOK_URL` is missing from the Vercel Production env; add it and redeploy. |
| `/api/notify` returns `502 upstream_error` | n8n responded non-2xx. Click **Execute workflow** and check n8n **Executions** for the Telegram node error. |
| Vercel logs show `invalid_answers` | The request failed validation; the log message names the failed rule. Old routine ids (`upper-body`, `lower-body`) are retired — the client now discards those stale entries. |
| Telegram message missing, but final screen shows "Emmanuel ya sabe que vas 💌" | The API accepted the call. Inspect the latest n8n execution: confirm the Telegram credential, numeric chat ID, that you started a chat with the bot, and that the workflow is **Active**. |
| Stale page after a deploy | Hard refresh (`Ctrl+Shift+R`) so the browser loads the latest hashed bundle. |
| Date text looks left-aligned or shows the wrong language on iOS | The visible date is no longer native text: a transparent native date input sits over a custom centered display (`19 dic 2026` / `Elige un día`), so the text is centered in the box and Spanish on every device while the OS picker still opens on tap. Verified at 360 px and 320 px. |
