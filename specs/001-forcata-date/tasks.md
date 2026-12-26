# Tasks 001 — ForCata Date Invitation

## 1. Discovery and specification

- [x] Capture flow, copy, food options, and all routine catalogs
- [x] Resolve A/B routine structure: Upper Body A/B — Torso completo, Lower Body A — Cuádriceps + glúteo, Lower Body B — Femoral + glúteo
- [x] Write `spec.md`, `plan.md`, `DESIGN.md`, `AGENTS.md`

## 2. Scaffold

- [x] `package.json`, TypeScript, Vite, Tailwind v4, ESLint, Vitest configs
- [x] Install dependencies and verify dev/build toolchain
- [x] Base `index.html`, favicon, `robots.txt`, `.gitignore`, `.env.example`

## 3. Domain and application

- [x] Food catalog without descriptions and four A/B routines with exact exercise copy
- [x] `AppointmentResponse` validation, summaries, Telegram message text, webhook payload (CC La Central)
- [x] `EvasionEngine` geometry (8 px trigger, 250 px escape, 20 px margin)
- [x] Domain unit tests
- [x] `HttpNotificationTransport` and `AppointmentNotifier` outbox
- [x] Notifier unit tests

## 4. API and automation

- [x] Self-contained `api/notify.ts` handler with validation, size limit, timeout, optional secret, A/B routine ids, CC La Central
- [x] API handler tests
- [x] `automation/n8n-telegram-summary.json` importable workflow (Webhook → Telegram)
- [x] README deployment + n8n setup instructions

## 5. UI

- [x] Theme tokens, base styles, decorative background
- [x] Shared UI: Button (compact md), Logo, icons, screen transition, confetti
- [x] Invitation: two-column desktop stage, question only, same-size adjacent Sí/No, gradual portal-based evasive No button
- [x] Confirmation: split glass card, 😭, question + "Obvio sí" only
- [x] Schedule: split glass card, intentional line, Día/Hora inputs, inline preview, "Elegir comida"
- [x] Food: compact five-across cards, icons + names only, disabled CTA until selection, "Tú eliges; yo invito."
- [x] Training modal: compact, heading + two buttons only
- [x] Routine picker: 2 × 2 horizontal cards for all four A/B routines
- [x] Routine detail: sticky sidebar + compact accordions, warmup, optional checklist, "Confirmar plan"
- [x] Final: corrected title, intentional one-liner, two-column recap + "Nos vemos en el CC La Central", delivery status, confetti
- [x] Scroll reset on every screen change; logo-only header; no step guide/progress bar
- [x] Responsive and reduced-motion polish

## 6. Verification

- [x] Flow tests for both branches + No cannot advance + four routine cards + Upper Body B
- [x] `pnpm verify` passes (72 tests)
- [x] Browser QA via headless Chrome: desktop 1440×900, mobile 360×780, short 360×640
- [x] QA: Sí/No same size & row (desktop 160×56, mobile 136×52); hovering Sí moves No 0 px
- [x] QA: gradual No glide (single 0.65 s ease-in-out tween, 320 ms cooldown) and touch-tap dodge
- [x] QA: no horizontal overflow; scrollY reset to 0 after routine and final; screenshots reviewed
- [x] Production function checks: 400/405/503 responses verified on Vercel

## 7. Deployment and delivery

- [x] Vercel CLI authenticated by user
- [x] Vercel project deployed to production at https://forcata.vercel.app
- [x] Vercel project Node version pinned to 24.x
- [x] `N8N_WEBHOOK_URL` configured in Vercel Production (n8n Cloud Production webhook)
- [x] n8n workflow imported/activated and Telegram credential connected (done in n8n by Emmanuel)
- [x] Production flow exercised end-to-end; API returned `200 { ok: true, delivered: true }`
- [ ] Telegram receipt confirmed by Emmanuel
- [x] Final URL and setup notes shared with user

## 8. Quality revision (v2)

- [x] Removed header step guide/progress bar and all "Paso X" eyebrows
- [x] Removed "Una pregunta importante" and "Prometo buena comida..." from step 1
- [x] Removed "Espera… ¿en serio?" and "Tranquila, yo tampoco lo puedo creer." from step 2
- [x] Removed food descriptions and the inline "Elige algo rico..." error
- [x] Removed modal supporting sentence
- [x] Smaller, compact visual scale; split horizontal desktop layouts across all screens
- [x] Reworked No motion: same-size adjacent start, hover-Sí stability, gradual 0.65 s glide
- [x] Added Upper Body B and renamed lower routines to Lower Body A/B; exact copy from brief
- [x] Corrected final title to "Me alegra que no hayas dicho que no" and location to "CC La Central"

## 9. Notification provider change (v3)

- [x] Switched delivery from WhatsApp Business Cloud to Telegram (bot token + chat ID only)
- [x] Renamed upstream payload field to `message`; n8n Telegram node reads `{{ $json.body.message }}`
- [x] Replaced workflow with `automation/n8n-telegram-summary.json`; Markdown parse mode, n8n attribution off
- [x] Updated spec, plan, README, AGENTS, `.env.example`, and tests for Telegram
- [x] Migrated package manager to pnpm 10 (`packageManager`, `pnpm-lock.yaml`, scripts, `vercel.json` build command, docs); Vercel deploy verified using pnpm
- [x] Configure real Telegram credential/chat ID in n8n, provide webhook URL, set `N8N_WEBHOOK_URL` in Vercel, verify receipt

## 10. Final polish (v4)

- [x] Centered the "Obvio sí" button under the heading in the confirmation card
- [x] Replaced the native time input with a dynamic `TimePicker` (sliding a. m./p. m. pill, 1–12 hour chips, 00/15/30/45 minute chips, live preview)
- [x] Removed the final subtitle "El “No” lo intentó. Tú dijiste que sí."
- [x] Changed the final title to "Me alegra que hayas dicho que sí"
- [x] Updated flow tests, DESIGN.md, README, spec, plan, and AGENTS for v4

## 11. n8n four-field contract and live webhook (v5)

- [x] Adapted `api/notify.ts` and `AppointmentResponse.toWebhookPayload()` to send exactly `{ fecha_hora, comida, entrena, rutina }`
- [x] Mapping: `fecha_hora` = `YYYY-MM-DD HH:mm`, `comida` = label, `entrena` = `Si`/`No`, `rutina` = routine name or `Ninguna`
- [x] Lowered bundled workflow node type versions to Webhook v2 / Telegram v1.2 for n8n compatibility; Telegram text now builds from the four fields
- [x] Updated domain/API tests and docs for the four-field contract (72 tests passing)
- [x] Stored n8n Cloud Production webhook as secret `N8N_WEBHOOK_URL` in Vercel Production and redeployed
- [x] Real end-to-end test via production `/api/notify` returned `200 { ok: true, delivered: true }`
- [ ] Emmanuel confirms the test Telegram message arrived

## 12. Telegram time marker (v6)

- [x] `fecha_hora` now uses Spanish 12-hour time with explicit `a. m.` / `p. m.` (e.g. `2026-12-20 7:30 p. m.`), mirroring the web UI
- [x] Added domain + API tests for evening (`p. m.`), morning (`a. m.`), midnight, and noon formatting; 72 tests pass
- [x] Updated README, spec, and plan mapping docs for `fecha_hora`
- [ ] Deploy and send a second real Telegram test at 19:30 to confirm the `p. m.` marker arrives (API returned 200)

## 13. Simple time picker (v7)

- [x] Replaced the chip-grid time picker with a single compact Apple-Calendar-style row of native selects (hour 1–12, minutes every 5, a. m./p. m.) prefilled at 7:00 p. m.
- [x] Removed the extra "Minutos" label, chip grids, error state, and animated pills; one 56 px pill matches the date field
- [x] Updated flow tests to use native selects (72 tests passing) and refreshed README, DESIGN, spec, plan, and tasks
- [x] Visual QA at 1440, 360, and 320 px: no overflow, live preview works (8:45 a. m.), final shows the chosen time

## 14. Outbox blocking bug (v8)

- [x] Diagnosed production 400s: a stale legacy outbox entry with a retired routine id was retried first and blocked newer submissions
- [x] API logs safe 400 reason (`invalid_request` / `invalid_answers` + issues) to Vercel logs
- [x] `HttpNotificationTransport` now throws `NotificationHttpError` with `retryable` classification
- [x] `AppointmentNotifier` discards non-retryable 4xx entries and continues with the next queued submission; 5xx/network failures still retry
- [x] Added notifier tests for discard-and-continue and retryable HTTP failures (72 tests passing)
- [x] Deployed and verified from the real production page with a simulated stale legacy outbox entry: old entry dropped, new submission got 200, final screen showed "Emmanuel ya sabe que vas", outbox empty

## 15. Mobile date input and repository hygiene (v9)

- [x] Fixed mobile date input overflow: mobile-only `appearance: none`, full-width/max-width/min-width constraints, clipped card, 16 px input text, and wrapper min-width guards
- [x] Verified production at 360 px and 320 px: date input fits inside the card, scrollWidth equals viewport, 56 px height
- [x] Rewrote `README.md` as a professional project guide (experience, architecture, contract, testing, deployment, security, troubleshooting)
- [x] Rebuilt `.gitignore` for credentials and local tooling: env files, `.vercel/`, `.npmrc`, `.n8n/`, secrets, keys, logs, QA artifacts; `.env.example` remains tracked
- [x] Replaced the real Telegram chat ID in the bundled workflow JSON with `REEMPLAZA_CON_TU_CHAT_ID`; no live webhook URL or bot token in the repo
- [x] Ran secret scan and `git check-ignore` checks; `pnpm verify` passes (72 tests)

## 16. Final WhatsApp CTA and mobile date centering (v10)

- [x] Sent delivery note now reads "Ahora puedes hablar con Emmanuel 💌"
- [x] Added a WhatsApp pill CTA (`wa → wa-dark`, WhatsApp glyph, "Hablar por WhatsApp") linking to `https://wa.me/dulceyemmanuel?s=p` in a new tab with `rel="noopener noreferrer"`; rendered only when delivery status is `sent`
- [x] Flow tests assert the new sent copy, link `href`/`target`/`rel`, and absence of the CTA in the queued state (72 tests passing)
- [x] Mobile date input text centered within the field: `text-center` + `sm:text-left`, equal horizontal padding on mobile, centered `::-webkit-date-and-time-value`
- [x] Updated DESIGN tokens/blueprint, README, spec (FR-16), AGENTS, and tasks
- [x] Deploy and visually verify final screen (desktop/mobile) and centered mobile date field: production 1440/360 QA passed, sent copy + WhatsApp link verified (`href`, `target`, `rel`), date centered with equal 40 px padding, no overflow

## 17. Robust centered date display (v11)

- [x] Replaced visible native date text with a custom centered Spanish display (`19 dic 2026` / "Elige un día") inside the 56 px Día pill
- [x] Kept a full-size transparent native `<input type="date">` overlay so the OS picker still opens on tap; desktop fine pointers call `showPicker()`
- [x] Wrapper `focus-within` ring, error border, left calendar icon, right chevron, 44 px side clearances so text stays truly centered at 320/360 px
- [x] Removed iOS/WebKit text-alignment CSS hacks; removed locale-dependent English native date text
- [x] Flow tests remain green (71); updated DESIGN, README, spec, and tasks
- [x] Deploy and verify in production at 390, 360, and 320 px: 56 px field, text center within 0.01 px of box center, Spanish `25 dic 2026`, no horizontal overflow, empty state "Elige un día"

## 18. Opening envelope letter modal (v12)

- [x] Added `LetterModal` portaled to `document.body` at `z-[90]` (above the evader portal at `z-[60]`); focus trap, Esc close, scroll lock
- [x] Closed stage: custom pink envelope with folded pocket, 3D opening flap, heart wax seal, "Para Catalina" and "Toca para abrir"; tapping animates the flap and seal before revealing the letter
- [x] Letter stage: cream paper card with header, scrollable body, exact original message, highlighted `dulceyemmanuel` and `3217089486`, inline `https://forcata.vercel.app/` link that closes the letter, "Pdt:" note, signature "Emmanuel" with no trailing quote, and "Abrir la invitación" CTA
- [x] Reduced-motion timing (40 ms) and responsive letter sizing (mobile card fits viewport, body scrolls internally)
- [x] Flow test covers envelope focus, opening, full message content, signature without quote, and CTA into the invitation; existing flows now pass through the letter first (72 tests passing)
- [x] Visual QA on desktop 1440×900 and mobile 360×780: envelope centered, evader fully covered by dialog, letter scrolls to Pdt + signature + CTA, no console errors
- [x] Deploy v12 to production and run final production smoke check: deployment ready, bundle contains envelope/letter copy, front returns 200 (72 tests passing)

## 19. Evader gating after letter (v13)

- [x] `EvaderButton` accepts `active`; while the letter modal is open it is not rendered and its pointer listener is off; closing the letter resets and mounts it at the home placeholder beside Sí
- [x] Window proximity `pointermove` only applies to mouse pointers; touch/pen movement (scrolling/swiping near No) is ignored, while `pointerdown`/`click` on No still triggers the glide
- [x] `InviteScreen` passes `evaderActive={!letterOpen}` and clears the dodge caption when inactive
- [x] Flow tests assert No is absent during the letter, present at home after closing, and untouched by touch-type `pointermove`; 72 tests passing
- [x] Updated DESIGN, README, spec, and tasks
- [x] Deployed and verified production at 360×780: No absent during letter; after closing, Sí/No both 136×52 on the same row with 12 px gap; touch `pointermove` over No left it untouched with no caption; touching No moved it 322 px and stayed on the invitation
