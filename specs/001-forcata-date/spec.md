# Spec 001 — ForCata Date Invitation

## Outcome

A mobile-first single-page site that lets Cata say yes to a date, choose when and what to eat, optionally pick a workout, and see a confirmed plan for **CC La Central**. Each completed answer is summarized to Emmanuel's Telegram through a Vercel Function and an n8n workflow.

## Users

| User | Need |
|------|------|
| Cata | A fast, charming, zero-friction way to answer the invitation, make a few choices, and see the final plan. |
| Emmanuel | A Telegram message with the confirmed date, time, food, and training plan as soon as Cata finishes. |

## Scope

**In scope:** an opening envelope-and-letter modal, one linear invitation flow, a gradual evasive "No" button, date/time selection, food selection, optional training prompt with four A/B routines, final plan screen, notification delivery with retry, n8n workflow artifact, Vercel deployment.

**Out of scope:** user accounts, editing answers after confirmation, multiple recipients, payments, maps integration, arbitrary user-typed messages, viewing past responses in the app.

## Functional requirements

| ID | Requirement |
|----|-------------|
| FR-0 | On every entry, a modal above the blurred invitation shows an animated pink envelope sealed with a heart and labeled "Para Catalina" / "Toca para abrir". Activating it opens the flap and reveals the original letter (full text from the brief, ending with signature "Emmanuel" and no trailing quote) inside a scrollable paper card. "Abrir la invitación", the inline `https://forcata.vercel.app/` link, the close button, or Esc closes the modal and leaves the invitation ready. The modal is portaled above the evader button, traps focus, and locks background scroll. |
| FR-1 | The first screen asks only "¿Te gustaría salir conmigo?" with a **Sí** button (heart icon) and a **No** button (broken-heart icon). No eyebrow, subtitle, step indicator, or progress guide is shown. **Sí** and **No** start directly beside each other at the same size, height, and spacing (16 px desktop, 12 px mobile). |
| FR-2 | The No button stays still while Cata interacts with Sí, the letter modal, or the rest of the page. It is not rendered while the letter is open and mounts at its home slot beside Sí once the letter closes. With a mouse, when the pointer reaches within 8 px of No it glides away smoothly; on touch devices, scrolling or swiping near No never moves it — only an actual press/tap on No (or click/focus/keyboard activation) triggers the glide. It stays inside the viewport, avoids covering Sí when possible, and never advances the flow. After the first dodge, the caption "El “No” se escapa solito." appears. |
| FR-3 | Pressing Sí advances to a confirmation screen containing only the 😭 emoji illustration, "¿De verdad dijiste que sí?", and the button "Obvio sí" centered under the heading. No eyebrow or subtitle. |
| FR-4 | "Obvio sí" advances to "¿Cuándo tienes tiempo libre?" with the intentional line "Tú eliges el día y la hora; yo me encargo del resto.", a centered `Día` field (compact Spanish date `19 dic 2026` / "Elige un día" over a transparent native date input for the OS picker), and one compact `Hora` row with three native selects (hour 1–12, minutes every 5 from 00–55, `a. m./p. m.`) prefilled at `7:00 p. m.`, plus primary CTA "Elegir comida". The day is required and past dates are rejected using the visitor's local day. When the date is valid, a slim inline preview shows the long Spanish date and 12-hour time, updating live with the time selects. |
| FR-5 | Continuing advances to "¿Qué vamos a comer?" with the line "Tú eliges; yo invito." and colored illustrated options: Pizza, Sushi, Burgers, Tacos, Típico. Cards show only the icon and the food name — no descriptions or taglines. Exactly one option can be selected; the primary button is disabled with label "Elige una comida" until then, and becomes "Seguir con {label}" once selected. |
| FR-6 | Food continue opens a centered modal containing only a dumbbell tile, the heading "¿Entrenamos primero?", and two buttons: "Sí, entrenamos primero" and "No, directo a la cita". No supporting sentence. |
| FR-7 | Choosing "No, directo a la cita" records `training = false`, `routine = null`, opens the final plan, and sends the notification. |
| FR-8 | Choosing "Sí, entrenamos primero" leads to "¿Qué vamos a entrenar?" with the line "Elige una rutina; yo me adapto." and four routines: **Upper Body A — Torso completo** (9 exercises), **Upper Body B — Torso completo** (10 exercises), **Lower Body A — Cuádriceps + glúteo** (warmup + 5 exercises), **Lower Body B — Femoral + glúteo** (warmup + 6 exercises). Each routine shows all sets/reps, rest, and technique text from the catalog. Exercises can be expanded/collapsed and checked off; checking off is optional. |
| FR-9 | In a routine detail, "Confirmar plan" records `training = true`, `routine = chosen id`, opens the final plan, and sends the notification. "Elegir otra rutina" / "Volver a las rutinas" returns to the picker. |
| FR-10 | Final screen shows the title "Me alegra que hayas dicho que sí", the location "Nos vemos en el CC La Central", the chosen date and time, and a recap of food and training plan. No subtitle or extra one-liner. |
| FR-11 | When the final plan opens, the browser submits the completed answers once to `/api/notify`. On failure it stores the submission and retries later (next load or `online` event). The final screen never blocks on delivery. |
| FR-12 | `/api/notify` rejects non-POST, malformed, or invariant-breaking payloads, then forwards exactly `{ fecha_hora, comida, entrena, rutina }` to `N8N_WEBHOOK_URL`. `fecha_hora` is `YYYY-MM-DD h:mm a. m.` or `YYYY-MM-DD h:mm p. m.` (Spanish 12-hour with AM/PM marker); `comida` is the selected food label; `entrena` is `"Si"` or `"No"`; `rutina` is the routine name or `"Ninguna"` when `entrena` is `"No"`. |
| FR-13 | The n8n workflow receives the four fields and sends the appointment summary to Emmanuel's Telegram using the Telegram node. |
| FR-14 | The flow is forward-only except for intentional back actions (Esc from training modal → food, "Volver" from routine picker → food, routine back actions → picker). There is no way to submit an incomplete plan. Every screen change resets scroll to the top. |
| FR-15 | Desktop layouts use horizontal space: two-column invitation, confirmation, date, final; five-across food cards; 2 × 2 routine picker; sidebar + list routine detail. Mobile stacks cleanly without horizontal overflow. |
| FR-16 | When notification delivery succeeds, the final screen shows "Ahora puedes hablar con Emmanuel 💌" and a WhatsApp CTA linking to `https://wa.me/dulceyemmanuel?s=p` in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). The CTA is not rendered while delivery is `sending` or `queued`. |

## Invariants

- `confirmed` is always `true` for a valid submission; the first question has no "no" outcome.
- A final answer has `training: boolean` and `routine: RoutineId | null` where `training === false` implies `routine === null`, and `training === true` implies `routine` is one of `upper-body-a | upper-body-b | lower-body-a | lower-body-b`.
- `date` is a real calendar date in `YYYY-MM-DD`; `time` is a valid `HH:mm`.
- `food` is one of `pizza | sushi | burgers | tacos | tipico`.
- Location is always `CC La Central`; it is not user-editable.
- No notification is sent unless all of the above hold.
- The Telegram message is built only from validated, controlled values — never from raw user text.
- The upstream JSON sent to n8n has exactly four keys: `fecha_hora`, `comida`, `entrena`, `rutina`. `fecha_hora` always carries an explicit `a. m.` or `p. m.` marker so the Telegram message is unambiguous.

## Routine catalog (source of truth for content)

### Upper Body A — Torso completo — 9 exercises, no warmup

1. Press inclinado con mancuernas — 3×6–10 · Descanso: 2 min · Técnica: escápulas atrás, pecho arriba, baja controlado y empuja fuerte.
2. Jalón al pecho supino — 3×8–12 · Descanso: 90–120 s · Técnica: pecho arriba, codos hacia abajo, sin balanceo, controla la subida.
3. Press plano — 3×8–10 · Descanso: 2 min · Técnica: escápulas atrás, baja al pecho, codos controlados, sin rebote.
4. Remo — 3×8–12 · Descanso: 90–120 s · Técnica: espalda neutra, lleva codos atrás, aprieta espalda, sin balanceo.
5. Elevaciones laterales — 3×12–20 · Descanso: 60–90 s · Técnica: brazos ligeramente flexionados, sube hasta hombros, baja lento, sin impulso.
6. Face pull — 2×12–20 · Descanso: 60–90 s · Técnica: lleva cuerda hacia la cara, abre las manos y aprieta deltoide posterior.
7. Curl de bíceps — 2×10–15 · Descanso: 60–90 s · Técnica: codos quietos, sin impulso, aprieta arriba y baja lento.
8. Tríceps en polea — 2×10–15 · Descanso: 60–90 s · Técnica: codos pegados, extensión completa, aprieta abajo y controla la subida.
9. Crunch abdominal en máquina — 3×8 · Descanso: 90 s · Técnica: bajar rápido y subir despacio.

### Upper Body B — Torso completo — 10 exercises, no warmup

1. Press plano — 3×6–10 · Descanso: 2 min · Técnica: escápulas atrás, pecho arriba, baja controlado y empuja fuerte.
2. Remo en máquina — 3×8–12 · Descanso: 90–120 s · Técnica: espalda neutra, codos atrás, aprieta la espalda, sin balanceo.
3. Press inclinado — 2×8–12 · Descanso: 2 min · Técnica: banco ~30°, escápulas atrás, baja al pecho alto y controla.
4. Jalón al pecho pronado — 3×8–12 · Descanso: 90–120 s · Técnica: pecho arriba, codos abajo, controla el regreso.
5. Press militar — 2×6–10 · Descanso: 2 min · Técnica: abdomen y glúteos firmes, no arquees la espalda, recorrido controlado.
6. Elevaciones laterales — 3×12–20 · Descanso: 60–90 s · Técnica: sin impulso, hombros relajados, controla especialmente la bajada.
7. Face pull — 2×12–20 · Descanso: 60–90 s · Técnica: cuerda hacia la cara, abre al final y aprieta atrás.
8. Curl de bíceps — 3×10–15 · Descanso: 60–90 s · Técnica: codos quietos, sin balanceo, baja lentamente.
9. Tríceps en polea — 3×10–15 · Descanso: 60–90 s · Técnica: codos pegados, extensión completa y regreso controlado.
10. Crunch abdominal en máquina — 3×8 · Descanso: 90 s · Técnica: bajar rápido y subir despacio.

### Lower Body A — Cuádriceps + glúteo — warmup + 5 exercises

**Calentamiento:** Bicicleta: 5–10 min suave · 2–3 series progresivas de sentadilla.

1. Sentadilla — 3×6–10 · Descanso: 2–3 min · Técnica: espalda neutra, abdomen firme, rodillas siguen los pies, baja controlado.
2. Prensa — 3×8–12 · Descanso: 2 min · Técnica: espalda y pelvis apoyadas, baja controlado, empuja con todo el pie.
3. Peso muerto rumano — 3×8–10 · Descanso: 2 min · Técnica: cadera atrás, espalda neutra, peso cerca de piernas, siente femorales.
4. Curl femoral — 2×10–15 · Descanso: 60–90 s · Técnica: cadera estable, flexiona controlado, aprieta femorales y baja lento.
5. Pantorrillas — 3×10–15 · Descanso: 60–90 s · Técnica: baja completo, sube completo, pausa arriba, sin rebotes.

### Lower Body B — Femoral + glúteo — warmup + 6 exercises

**Calentamiento:** Bicicleta: 5–10 min suave · Series progresivas del primer ejercicio.

1. Peso muerto rumano — 3×6–10 · Descanso: 2–3 min · Técnica: cadera atrás, espalda neutra, peso cerca del cuerpo, controla todo el recorrido.
2. Sentadilla / Hack Squat — 3×8–10 · Descanso: 2 min · Técnica: pies firmes, rodillas siguen los pies, baja controlado y empuja con todo el pie.
3. Prensa — 3×10–12 · Descanso: 2 min · Técnica: pelvis apoyada, baja controlado, empuja con todo el pie.
4. Curl femoral — 3×10–15 · Descanso: 60–90 s · Técnica: cadera estable, aprieta femorales, movimiento controlado.
5. Extensión de cuádriceps — 2×12–15 · Descanso: 60–90 s · Técnica: extiende controlado, aprieta arriba, baja lentamente.
6. Pantorrillas — 3×10–15 · Descanso: 60–90 s · Técnica: recorrido completo, pausa arriba y sin rebotes.

> Decision: both upper and lower routines are named A/B. The brief supplies Upper Body A and Upper Body B (the second lists Crunch abdominal after exercise 9; it is kept as exercise 10 so every item is numbered consistently). The existing lower routines map to Lower Body A (Cuádriceps + glúteo) and Lower Body B (Femoral + glúteo). All four appear in "¿Qué vamos a entrenar?".

## Acceptance criteria

- [ ] Given a first visit, then the envelope letter modal is shown above the blurred invitation with focus on the envelope, the "No" button is not rendered, and after closing the letter No appears exactly beside Sí, same size, without having moved.
- [ ] Given the invitation on a touch device, when a touch pointer moves near No without pressing it, then No does not move; pressing/tapping No triggers the glide and the invitation remains.
- [ ] Given the envelope is activated, then the flap opens and the letter displays the complete original message with signature "Emmanuel" (no trailing quote); any close/continue path reveals the invitation.
- [ ] Given the first screen, then only the question and the Sí/No buttons are shown; Sí and No are adjacent and the same size.
- [ ] Given the pointer hovers Sí or elsewhere, then No does not move.
- [ ] Given the pointer reaches No, presses it, focuses it, or tries to click/tap it, then it glides smoothly away and the screen remains on the invitation.
- [ ] Given the invitation, when Cata clicks Sí, then the confirmation screen shows 😭, "¿De verdad dijiste que sí?", and "Obvio sí" centered under the heading, with no eyebrow/subtitle.
- [ ] Given the confirmation, when Cata clicks "Obvio sí", then "¿Cuándo tienes tiempo libre?" is shown with the intentional line, the Día date input, and the single Hora row prefilled at 7:00 p. m.
- [ ] Given a missing or past date, when Cata submits, then an inline date error is shown and the flow does not advance.
- [ ] Given a valid date and any hour/minute/period selection, then the inline date/time preview appears and "Elegir comida" advances to the food screen.
- [ ] Given the food screen, then cards show only colored icons and names, and "Elige una comida" is disabled until a choice is made.
- [ ] Given the food screen, when Cata selects one option and continues, then the compact "¿Entrenamos primero?" dialog opens with no supporting sentence.
- [ ] Given the dialog, when Cata chooses "No, directo a la cita", then the final screen shows the chosen date/time, food, no routine, and a notification is sent once.
- [ ] Given the dialog, when Cata chooses "Sí, entrenamos primero", then the routine picker with four A/B routines is shown.
- [ ] Given any routine, when opened, then every exercise, rest, technique, and warmup item from the catalog is present, the first exercise is expanded, and the previous scroll position is reset to the top.
- [ ] Given a routine, when Cata clicks "Confirmar plan", then the final screen shows the chosen routine and a notification is sent once.
- [ ] Given the final screen, then it contains "Me alegra que hayas dicho que sí", "CC La Central", the long date, and the time, with no subtitle.
- [ ] Given successful delivery, then the final screen shows "Ahora puedes hablar con Emmanuel 💌" and a "Hablar por WhatsApp" link with `href="https://wa.me/dulceyemmanuel?s=p"`; given a queued or sending state, then that link is absent.
- [ ] Given a failed notification, when the app is reloaded or the browser reconnects, then the pending submission is retried without user action.
- [ ] Given the n8n webhook receives a payload, then it is the four-key JSON `{ fecha_hora, comida, entrena, rutina }` with an explicit `a. m.`/`p. m.` time marker and Telegram receives one message with date/time, food, training answer, and routine.

## Non-functional requirements

- **Responsive:** usable from 320–360 px wide through desktop; no horizontal scroll; desktop uses horizontal space with split layouts; primary buttons reachable without zoom.
- **Accessible:** WCAG AA contrast, keyboard support, focus-visible styles, dialog focus trap, labelled inputs, reduced-motion support.
- **Fast:** static Vite build, local fonts, no heavy UI library.
- **Private:** `noindex, nofollow`; no analytics; no third-party requests at runtime; secrets only server-side.
- **Resilient:** n8n failure never breaks the final screen; notifications retry via the persisted outbox.
- **Maintainable:** SDD docs, typed domain, unit + flow tests, lint and typecheck in `pnpm verify`.
