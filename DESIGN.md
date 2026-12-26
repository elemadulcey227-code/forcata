# ForCata — Design System

**Feeling:** a hand-written love note on soft cotton paper — warm, playful, calm, never childish. Pastel and airy, with bright pink only where the eye should land. Every screen uses the horizontal canvas on desktop and stays compact on mobile.

## Brand

- **Name:** ForCata (`For` + `Cata`). Always one word, capital F and capital C.
- **Logo lockup:** `For` in indigo (`#5B4BDB`), `Cata` in bright pink (`#FF4F8B`), set in Fraunces bold, tight tracking, with a tiny heart accent. Hero wordmark is `1.55rem` mobile / `1.75rem` desktop.
- **Voice:** short, intentional, lightly teasing Spanish. Every line earns its place: no filler subtitles, no repeated explanations, no step labels. No guilt, no pressure, no slang tied to one city. Colombian-neutral phrasing. Proper accents and punctuation.
  - Do: "¿Te gustaría salir conmigo?", "Tú eliges; yo invito.", "El “No” se escapa solito."
  - Avoid: "Una pregunta importante", "Prometo buena comida...", "Tranquila, yo tampoco lo puedo creer.", "Podemos sudar un poco antes de la cita. ¿Te animas?", "Clásica y para compartir."

## Color tokens

Defined in `src/index.css` via Tailwind v4 `@theme`.

| Token | Hex | Use |
|-------|-----|-----|
| `cream` | `#FFF8F5` | App background base |
| `petal` | `#FFF0F4` | Soft panels |
| `ink` | `#392238` | Headings and primary text |
| `muted` | `#6F556A` | Secondary text (AA on cream) |
| `cata` | `#FF4F8B` | Bright brand pink: logo, illustration accents, rings, large decorative shapes only |
| `berry` | `#C8255B` | Accessible interactive pink: primary buttons, links, selected borders, small pink text on any pastel surface (5.4:1 with white, 4.5:1 on blush) |
| `berry-dark` | `#A61F4A` | Hover/pressed primary state and stronger pink text |
| `for` | `#5B4BDB` | Indigo for "For", calm accents, icon tiles |
| `blush` | `#FFE4EC` | Pink tints, chips, soft highlights |
| `lilac` / `lilac-ink` | `#E9E3FF` / `#5645D6` | Upper Body A icon tile and accent |
| `sky` / `sky-ink` | `#DCEBFF` / `#2B64B5` | Upper Body B icon tile and accent |
| `peach` / `peach-ink` | `#FFE5D1` / `#9C4C17` | Warm accents, pizza tile, Lower Body A accent |
| `mint` / `mint-ink` | `#DDF6EE` / `#176A5A` | Fresh accents, sushi tile, Lower Body B accent, completed states |
| `butter` / `butter-ink` | `#FFF0C7` / `#946713` | Sunny accents, burger tile, warmup card |
| `wa` / `wa-dark` | `#0E7C66` / `#0A5F52` | WhatsApp CTA gradient on the final screen (AA white text) |

Rules:

- `cata` is not used for small text on light backgrounds (contrast is 3.0:1). Use `berry` for readable pink text.
- Primary CTA: white bold text on a `berry → berry-dark` gradient, with a soft pink glow. One primary CTA per view.
- Background: cream base with four large, blurred pastel blobs (pink top-left, lilac top-right, peach bottom-left, mint bottom-right) at low opacity, a faint dot grid, and a few floating hearts/sparkles. Decor never competes with text.
- Surfaces: white at 80–92% opacity, 1 px white border, `rounded-[2.25rem]` for screen cards and `rounded-[1.25rem]`–`[1.65rem]` for inner panels, soft rose-tinted shadow. No hard black shadows.

## Typography

| Role | Font | Weight | Notes |
|------|------|--------|-------|
| Display | Fraunces Variable (`font-display`) | 650–800 | Headings, logo, numbers. Tight tracking `-0.03em`, line-height ~1.02–1.04, `text-wrap: balance` |
| Body / UI | Plus Jakarta Sans Variable (`font-sans`) | 400–800 | Paragraphs, buttons, inputs, labels. Body ≥ 16 px; helper/technical copy 11–13 px where appropriate |

- Fonts are bundled through `@fontsource-variable/*`; never load Google Fonts at runtime.
- Heading scale is deliberately a step smaller than v1: invitation `clamp(2.35rem, 5.1vw, 4rem)`, confirmation `clamp(2.15rem, 4.6vw, 3.35rem)`, date `clamp(2.1rem, 4.2vw, 3.15rem)`, food `clamp(2.05rem, 4.3vw, 2.9rem)`, picker `clamp(2.1rem, 4.4vw, 3rem)`, routine title `clamp(2rem, 3vw, 2.3rem)` in a 19 rem sidebar, final `clamp(2.05rem, 4.3vw, 3.05rem)`.
- No eyebrow/kicker labels, no step labels, no numbered progress bars.

## Horizontal layout system

Desktop uses the width instead of stacking a narrow column:

- **Invitation:** two columns — heart illustration left (≈16.5 rem), question + buttons right.
- **Confirmation:** wide glass card with emoji tile left, question + button right.
- **Date:** wide glass card split 46/54 — icon + title + intentional line left; fields, inline preview, and CTA right.
- **Food:** one row of five compact cards inside a max-w-4xl card.
- **Routine picker:** 2 × 2 grid of wide horizontal cards.
- **Routine detail:** max-w-6xl glass card with a 19 rem sticky sidebar (back link, icon + title, meta, progress) and a fluid exercise column.
- **Final:** max-w-4xl glass card split into message column (title, one-liner, chips, delivery note) and location panel.

Mobile stacks these grids into a single centered column. Page shell: logo-only header, centered main, tiny footer "ForCata · Hecho con cariño para Cata".

## Shape, spacing, elevation

- Radii: screen cards `2.25rem`; inner panels and list items `1.25rem`–`1.65rem`; buttons, chips, and check controls fully rounded.
- Spacing rhythm: 4 / 8 / 12 / 16 / 24 / 32 px. Screen card padding `p-5` mobile, `p-8`–`p-9` desktop.
- Tap targets ≥ 44 × 44 px; buttons use the compact `md` size (52 px mobile, 56 px desktop). Buttons are full width on mobile where they sit under a heading; icon-led actions stay inline. `fullWidth` is explicit.
- Avoid visual clutter: one illustration/icon moment per screen, one main action, generous whitespace.

## Motion

- Library: `motion/react` (`AnimatePresence`, `motion`, `MotionConfig reducedMotion="user"`).
- Screen change: `AnimatePresence mode="wait"`; enter opacity 0→1, y 18→0, scale 0.985→1, 0.34 s; exit opacity→0, y −10, 0.18 s. Easing `cubic-bezier(0.22, 1, 0.36, 1)`. Every screen change resets scroll to the top.
- Idle accents: slow floating hearts (8–11 s), gentle icon bob/float (3.6–5.4 s), soft pulse on small stars. Subtle; never distract from reading.
- Time row: native selects styled as one compact pill; `focus-within` highlights the whole row, and the preview strip updates live with height/opacity.
- Press feedback: buttons scale to 0.98 on press; cards lift 2–4 px on hover and settle on tap.
- Accordion in routines: height auto animation ~0.22 s; chevron rotates 180°.
- Final screen: one gentle confetti drift (~2.1–2.6 s) that fades out; no continuous motion.

### Evasive "No" button

- **Start state:** No sits directly beside Sí, same width, height, padding, text size, icon size, and 16 px gap on desktop (12 px mobile). Both use the same `md` button metrics; each is 160 px × 56 px on desktop and 136 px × 52 px on mobile.
- **Inert behind the letter:** While the opening letter modal is open, the evader portal is not rendered and its listeners are off. When the letter closes, the button mounts/resets at its home placeholder beside Sí. It never moves behind an overlay.
- **Trigger:** for a mouse, only when the pointer comes within 8 px of the No rectangle or enters/presses it. For touch/pen, proximity `pointermove` is ignored (scrolling near No does nothing); it only moves when she actually presses/clicks No (`pointerdown`/`click`). Hovering Sí does **not** move No. Keyboard focus/Enter/Space also triggers a dodge.
- **Target:** when triggered, `EvasionEngine.escape()` sends the button to a target center 250 px from the pointer in the away direction, choosing the least-angular candidate that stays ≥ 20 px inside the viewport and avoids the Sí button when possible.
- **Movement:** a single target change animates as a 0.65 s tween with `cubic-bezier(0.45, 0, 0.25, 1)` (gentle start, gentle stop), no snappy spring. Pointer-triggered retargets are rate-limited to one every 320 ms. Press/click/focus/keyboard triggers may retarget immediately and always follow the same smooth tween.
- **Impossible by construction:** `pointerdown`, `click`, `focus`, Enter, and Space never call `onYes`. Keyboard focus and activation only cause another smooth dodge.
- **Portal:** the placeholder stays in the flex layout; the real button is portaled to `document.body` at `position: fixed`, so screen transition transforms never break its coordinates.
- **Caption:** after the first dodge, a single quiet line appears in reserved space under the buttons: "El “No” se escapa solito."

## Screen blueprints

### 0. Letter envelope modal (first entry)

- Portaled to `document.body` at `z-[90]` (above the evader at `z-[60]`) over `bg-ink/45 backdrop-blur-md`. Focus trapped; Esc closes; backdrop click does not close.
- **Closed stage:** centered pink envelope (19 rem mobile / 22 rem desktop, 1.42:1), soft cata glow, rounded 1.75 rem. Gradient blush body with a folded pocket (clip-path V and a white highlight line), deeper pink triangular flap with a 3D `rotateX` opening, and a round `cata → berry` heart seal. Lower front: "Para Catalina" in Fraunces bold italic berry and the uppercase hint "Toca para abrir". Whole envelope is one button ("Abrir carta para Catalina"); hover lifts/tilts slightly.
- **Opening:** tapping sets `Abriendo…`, disables the button, fades/scales the seal out and rotates the flap up (-165°) over 0.62 s; after 680 ms (40 ms under reduced motion) the envelope cross-fades to the letter card.
- **Letter stage:** cream paper card `#FFFDF9`, max-w-2xl, rounded 2 rem, shadow-glow. Header strip (petal → white → lilac) with heart + "Para Catalina" and a 44 px close button. Scrollable body shows the original message verbatim: "Hola Catalina," in Fraunces 2–2.35 rem, paragraphs at 15–16 px with relaxed leading, highlighted `dulceyemmanuel` and `3217089486`, the URL `https://forcata.vercel.app/` as an inline berry underlined button that closes the letter, the "Pdt:" line in a soft petal note, and the signature "Emmanuel" in italic Fraunces berry (no trailing quote). Footer strip with full-width primary "Abrir la invitación".
- On mobile the card stays inside the viewport; only the letter body scrolls (max height `calc(100dvh - 15rem)`). Under reduced motion all transitions are instant and the delay is 40 ms.

### 1. Invitation

- Two-column stage, max-w-5xl. Heart illustration with soft orbit/sparkles. No card, no eyebrow, no subtitle.
- H1: "¿Te gustaría salir conmigo?" with "salir conmigo" in italic `berry` + hand-drawn underline.
- Actions: primary "Sí" + heart; secondary "No" + broken heart. Same size, adjacent.
- Caption area under actions (reserved height; only the dodge line).
- Nothing else on the stage.

### 2. Confirmation

- Wide glass card, max-w-4xl. Left: tilted pastel tile with 😭 and two tiny sparkles. Right: H1 "¿De verdad dijiste que sí?" and primary button "Obvio sí" + sparkles, centered under the heading in its column on every breakpoint.
- No eyebrow, no subtitle.

### 3. Date and time

- Wide glass card, max-w-5xl, split into two columns on desktop.
- Left: small blush calendar tile, H1 "¿Cuándo tienes tiempo libre?", one intentional line: "Tú eliges el día y la hora; yo me encargo del resto."
- Right: a 56 px **Día** field built as a custom centered display over a full-size transparent native date input:
  - Left: berry calendar icon. Center: compact Spanish date `19 dic 2026` (or muted placeholder "Elige un día"), absolutely centered with `inset-0 flex items-center justify-center` so OS text rendering can never push it off-center. Right: small muted chevron.
  - The opacity-0 native `<input type="date">` covers the whole pill: tapping opens the OS picker on phones; on fine pointers, `showPicker()` opens the desktop date picker. Focus ring comes from the wrapper's `focus-within`; errors recolor the border.
  - Emits `YYYY-MM-DD`; no native text alignment quirks and no English locale display.
- Right below: a single **Hora** row shaped like Apple's compact calendar time field:
  - One 56 px rounded pill containing three borderless native `<select>` controls: hour `1–12`, minutes every 5 (`00–55`), and period `a. m. / p. m.`, separated by a soft berry colon, each with a small chevron; period is right-aligned.
  - Prefilled at `7:00 p. m.`; tapping any part opens the native picker (wheel on phones, dropdown on desktop). No chips, no popover, no extra labels. Focus-within shows the berry border + pink ring.
  - Emits a 24-hour `HH:mm` value. Inline date errors after submit: "Elige el día de la cita.", "Esa fecha ya pasó. Elige un día a partir de hoy." No time error state and no helper filler.
- When a valid date exists, the slim preview strip shows calendar/clock icons + long Spanish date + 12-hour time, updating live when any time select changes.
- Primary CTA: "Elegir comida".

### 4. Food

- Glass card, max-w-4xl. H1 "¿Qué vamos a comer?"; line: "Tú eliges; yo invito."
- Five compact cards in a centered wrapping flex: 2 per row mobile, 3 + 2 tablet, 5 equal columns desktop. Each card: 64 px pastel icon disc with a custom colorful SVG illustration (no taglines/notes), 20–22 px name, selection check badge. Selected card gets a `berry` ring, white fill, and slight lift.
- Options: Pizza (peach), Sushi (mint), Burgers (butter), Tacos (sky), Típico (blush).
- Primary button is disabled until a choice exists: label "Elige una comida" → "Seguir con {label}". No inline error copy.

### 5a. Training prompt (modal)

- Opens after food continue over a blurred plum-tinted backdrop. Centered dialog, max-w-sm, cream surface, `rounded-[1.85rem]`.
- Content only: dumbbell tile in lilac, H2 "¿Entrenamos primero?", primary "Sí, entrenamos primero", secondary "No, directo a la cita". No kicker, no supporting sentence.
- No backdrop-click dismiss. Esc closes and returns to food. Focus is trapped; initial focus on the primary action; focus returns on close.

### 5b. Routine picker

- Back link top-left ("Volver"). Centered H1 "¿Qué vamos a entrenar?"; line: "Elige una rutina; yo me adapto."
- 2 × 2 grid of wide horizontal cards (single column mobile): 48 px icon tile, routine name, colored subtitle, count line (`9 ejercicios`, `10 ejercicios`, `5 ejercicios · calentamiento`, `6 ejercicios · calentamiento`), arrow disc.
  - **Upper Body A** — "Torso completo" — 9 exercises. Lilac tile, dumbbell icon.
  - **Upper Body B** — "Torso completo" — 10 exercises. Sky tile, flexed-biceps icon.
  - **Lower Body A** — "Cuádriceps + glúteo" — warmup + 5 exercises. Peach tile, footprints icon.
  - **Lower Body B** — "Femoral + glúteo" — warmup + 6 exercises. Mint tile, flame icon.

### 5c. Routine detail

- Max-w-6xl glass card with a 19 rem sticky desktop sidebar and a fluid right column; stacked on mobile.
- Sidebar: ghost "Volver a las rutinas", 48 px icon tile beside H1 routine name + colored subtitle, meta chips, progress ("X de N completados" + thin mint progress bar).
- Right column: warmup panel (butter, flame tile, "Calentamiento", bullet rows) when present; "Ejercicios" heading with tiny hint "Toca para ver la técnica."; compact accordion list.
- Exercise item: 32 px circular check control (number → check, mint fill when done), display title, `sets × reps` pill, chevron. Expanded panel: "Descanso:" + rest, "Técnica:" + cue. First exercise starts expanded. Completion is optional and never blocks continuing.
- All routine copy renders verbatim from `src/domain/catalog.ts`, including rest ranges and technique cues.
- Bottom actions: primary "Confirmar plan"; secondary "Elegir otra rutina" (both full width on mobile, auto on desktop, primary right).

### 6. Final plan

- Max-w-4xl glass card, two columns on desktop; one subtle confetti layer behind content.
- Left column: heart icon badge; H1 "Me alegra que hayas dicho que sí" with final "sí" in italic `berry`; no subtitle; recap chips "Comida · {food}" and "Entrenamos · {routine}" or "Plan · Directo a la cita".
- Delivery block under the chips: sending → spinner + "Avisándole a Emmanuel…"; queued → clock + "Tu respuesta quedó guardada para enviarla en un momentico."; sent → mint check disc + "Ahora puedes hablar con Emmanuel 💌" followed by a compact WhatsApp pill (min-height 44 px, `wa → wa-dark` gradient, white WhatsApp glyph, label "Hablar por WhatsApp", opens `https://wa.me/dulceyemmanuel?s=p` in a new tab with `noopener noreferrer`). The pill is not rendered while sending/queued. On mobile the block centers; on desktop it aligns left with the title and chips.
- Right column location panel: soft pink→lilac gradient, map-pin disc, "Nos vemos en el" eyebrow, "CC La Central" in large display type, stacked calendar date ("Sábado, 26 de diciembre de 2026") and clock time ("7:30 p. m.") with icons.

## Shared components

- **App shell:** cream background with pastel field and decor; logo-only header (no progress/step guide); centered main; tiny footer. Minimum 100dvh.
- **Button:** pill, bold label, icon slot. Variants: `primary` (berry gradient, glow), `secondary` (white/85, ink, thin border), `ghost` (transparent, muted → ink). Sizes: `sm` 44 px, `md` 52/56 px (default), `lg` unused. Disabled state: 50% opacity, no press scale. Visible focus ring `focus-ring`.
- **Icon tile:** 40/48/56 px pastel square with icon; accent variants lilac, sky, peach, mint.
- **Glass card:** white/80 + backdrop blur + border white/80 + `shadow-glow`.

## Accessibility

- `lang="es"`, semantic `header/main/footer`, one `h1` per screen.
- Buttons have explicit labels; food cards use `aria-pressed`; accordion buttons use `aria-expanded`/`aria-controls`; check controls use `aria-pressed` + descriptive label.
- Inputs have real `<label>`s, `aria-invalid`, `aria-describedby` when an error is visible.
- Modal: `role="dialog"`, `aria-modal="true"`, labelled by its heading, focus trap, Esc handling.
- Minimum contrast AA for text and controls (berry chosen to pass on every pastel surface). Visible `:focus-visible` styles on every interactive element.
- Hit areas ≥ 44 px. No hover-only interactions.
- Decorative SVGs and floating elements are `aria-hidden` and not focusable.
- Animations respect reduced motion; the evader still escapes (instantly with reduced motion).
