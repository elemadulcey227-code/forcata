# AGENTS.md — ForCata

ForCata is a single-page, Spanish-language date invitation for Cata. It is a small, polished React app with a domain-driven core, a Vercel Function for notifications, and an n8n → Telegram handoff.

## Source of truth

Read these before changing behavior or visuals:

1. `specs/001-forcata-date/spec.md` — what the product must do.
2. `specs/001-forcata-date/plan.md` — architecture, API contract, and deployment.
3. `DESIGN.md` — palette, typography, motion, components, and copy tone.
4. `specs/001-forcata-date/tasks.md` — implementation and verification checklist.

If behavior changes, update the spec first, then code and tests.

## Quick path

```bash
pnpm install
pnpm dev             # Vite dev server
pnpm test            # Vitest unit + flow tests
pnpm lint
pnpm typecheck
pnpm build
pnpm verify          # lint + typecheck + test + build
```

## Architecture at a glance

| Layer | Location | Responsibility |
|-------|----------|----------------|
| Domain | `src/domain/` | Pure rules: appointment validation/formatting, routine and food catalogs, pointer-evasion geometry. No React, no DOM. |
| Application | `src/application/` | Notification transport and persistent outbox (retry queue). |
| UI | `src/components/`, `src/App.tsx` | Screens, illustrations, animations, local interaction state. |
| API | `api/notify.ts` | Self-contained Node function: validates a completed answer, maps it to the four-field n8n JSON (`fecha_hora`, `comida`, `entrena`, `rutina`), and forwards it server-side to n8n. |
| Automation | `automation/n8n-telegram-summary.json` | Importable n8n workflow: Webhook → Telegram |
| Tests | `tests/` | Domain/API unit tests and jsdom flow tests. |

### Object-oriented core

- `AppointmentResponse` (`src/domain/appointment.ts`) — invariant-enforcing value object. Use `AppointmentResponse.from(raw)` on every UI/application boundary; it throws `AppointmentValidationError` for invalid input. It owns formatted UI summaries and the four-field webhook payload shape (`fecha_hora`, `comida`, `entrena`, `rutina`).
- `RoutineCatalog` (`src/domain/catalog.ts`) — read-only catalog for foods and the four A/B routines (Upper Body A/B, Lower Body A/B). Location is `CC La Central`.
- `EvasionEngine` (`src/domain/evasion.ts`) — pure geometry for the impossible-to-click "No" button.
- `AppointmentNotifier` (`src/application/notifier.ts`) — persistent outbox around an injectable transport. Keeps delivery reliable and testable.
- `HttpNotificationTransport` — same-origin `POST /api/notify` adapter.

Keep React components thin: derive display data from domain classes and pass callbacks down.

**Vercel API constraint:** Vercel compiles `api/notify.ts` as a single function and does not bundle imports from `src/` (an extensionless import causes `ERR_MODULE_NOT_FOUND` at runtime). For this reason `api/notify.ts` intentionally mirrors the validation, labels, routine ids, and four-field payload mapping from `src/domain/`. When you change the contract or labels, update both files and their tests. Do not add imports from `src/` inside `api/`.

## Conventions

- TypeScript strict mode. Prefer `import type` for types (`verbatimModuleSyntax` is on).
- Use **pnpm** (pinned in `packageManager`); only `pnpm-lock.yaml` is committed; `package-lock.json` is not used.
- React function components and hooks only. Domain/application logic lives in classes.
- Tailwind CSS v4 with tokens defined in `src/index.css` (`@theme`). Use tokens such as `bg-cream`, `text-ink`, `text-berry`, `bg-blush`, `font-display`; avoid arbitrary hex values outside SVG illustrations and theme definitions.
- No comments in code unless a non-obvious constraint needs explaining. Prefer clear names.
- Copy rules: UI copy and Telegram copy are in Spanish (warm, neutral Colombian Spanish). Every visible line must carry intention — no filler kickers, step guides, redundant subtitles, or food descriptions. Screen copy is specified in `DESIGN.md`. Identifiers, docs, and code comments are in English.
- No step indicator or progress guide anywhere; the header is logo-only. Desktop layouts use horizontal space (split cards, five-across food cards, 2 × 2 routine picker, sidebar + list routine detail). Keep sizes compact: default button size `md`.
- Respect `prefers-reduced-motion`; all interactions must still work with animations disabled.
- Mobile-first. Verify at 320/360 px, 768 px, 1280 px, and with a short viewport height.
- Never expose `N8N_WEBHOOK_URL` or any secret with a `VITE_` prefix. Only `api/notify.ts` reads it.
- Notification is triggered only when the plan is complete and valid. Never notify on partial drafts.
- The "No" button of the first screen has no success path: every pointer, touch, keyboard, and click path evades and never advances.
- "No" starts beside "Sí" at the same size. It must not move while Cata hovers "Sí": the threat trigger is 8 px from No's edge. Movement is a 0.65 s ease-in-out glide with a 320 ms pointer-trigger cooldown, never a snap.
- Every entry opens with the animated envelope letter modal (`LetterModal`, portaled to body at `z-[90]` so it is above the evader button). The letter must show the original message verbatim and end with the signature "Emmanuel" — no trailing quote. "Abrir la invitación" closes it.
- Every screen change resets scroll to the top (`window.scrollTo(0, 0)`).

## Environment

Copy `.env.example` to `.env.local` for local serverless work. On Vercel, configure:

| Variable | Required | Purpose |
|----------|----------|---------|
| `N8N_WEBHOOK_URL` | Yes for delivery | Production n8n Webhook URL that sends the Telegram summary. Server-side only. |
| `N8N_WEBHOOK_SECRET` | No | Optional shared secret sent as `x-forcata-secret`; validate it in n8n if used. |

If `N8N_WEBHOOK_URL` is missing or unreachable, the final screen still works; the browser outbox keeps the submission and retries on reload or when the browser comes back online.

## Definition of done

- [ ] `pnpm verify` passes.
- [ ] A full flow test covers both the "directo a la cita" and "entrenamos primero" branches, including Upper Body B and the four routine cards.
- [ ] The "No" button cannot advance the flow from any input method and only glides away when the pointer reaches it (hovering Sí does not move it).
- [ ] Final screen shows "Me alegra que hayas dicho que sí" and "CC La Central"; after successful delivery it shows "Ahora puedes hablar con Emmanuel 💌" and the WhatsApp CTA to `https://wa.me/dulceyemmanuel?s=p`.
- [ ] Production build works on Vercel and `/api/notify` returns `200` with a real n8n webhook.
- [ ] The Telegram summary received by Emmanuel contains date/time, food, training answer (`Si`/`No`), and routine (`Ninguna` when not training).
- [ ] `DESIGN.md` and the spec still match the shipped UI.
- [ ] No secrets are committed.

## Commands and deployment

```bash
vercel --prod --yes                       # deploy from the repo root
vercel env add N8N_WEBHOOK_URL production # set the webhook server-side
```

The Vercel project uses the Vite preset (`pnpm run build` → `dist/`) and auto-detects `api/notify.ts`. Package manager is pnpm 10 (`packageManager` field + `pnpm-lock.yaml`); do not commit `package-lock.json`.
