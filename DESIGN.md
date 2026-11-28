# DESIGN.md

The design system for briatti.com. Tokens here are the single source of truth; `index.html`
declares them once in `:root` and nothing hardcodes a colour outside that block. `legal.html` and
`404.html` reuse the same tokens (and the same self-hosted `@font-face` block) at a reduced scale,
with no site navigation of their own. Caveat is the one exception: it is declared only in
`index.html`, because the hero lead is its only user.

## Design read

A B2B services landing page for sceptical SMB operators, in an editorial trust-first language,
built with native CSS and SVG only. Dials: variance 6, motion 6, density 3. The visual layer is the
pre-redesign hero — cobalt-to-teal gradient word, three blurred colour fields, a raised gradient panel
and a gradient action — over the flat, border-first sections below it. The eyebrow pill that used to
sit above the headline, and the pulse dot inside it, were removed at the owner's direction on
2026-11-28; the headline is now the first thing in the hero.

## Palette - "Cobalt + Paper"

The brand board at `_source/img/qwenlogo.png` supplies ink `#111111`, cobalt `#1F4E79`, teal
`#164E4A` and sand `#E6E1D8`. The owner keeps `#FBFBFA` for the paper (the logo plate) and the
original cool neutrals; the board's `#FAF9F6` is not used. The page ink is the original `#11181D`;
the favicon, OG card and Organization logo keep the board's `#111111`, a deliberate one-step split.
This replaces the previous indigo `#6366f1`, which is the default accent of AI-generated landing
pages and reads as generic.

| Token | Value | Role |
| --- | --- | --- |
| `--ink` | `#11181D` | Primary text and the dark band. The favicon, OG card and logo keep the asset ink `#111111` |
| `--ink-rgb` | `17,24,29` | Alpha helper for the dot grid, the blurred fields and the shadows; not a second colour |
| `--white` | `#FFFFFF` | Button and nav text, the diagram cards and the hero panel's white stop |
| `--ink-2` | `#4A5259` | Secondary text |
| `--ink-3` | `#63696F` | Labels, captions, meta. Held dark enough to clear 4.5:1 on `--paper-2`, not just on white |
| `--paper` | `#FBFBFA` | Page background (the logo plate colour) |
| `--paper-2` | `#F4F5F3` | Alternating section background |
| `--line` | `#E3E5E2` | Hairlines, borders |
| `--line-2` | `#D9DCD8` | Stronger hairline, timeline spine |
| `--line-tint` | `#D5DFE8` | Border on the audit card and the Zero-Risk Pilot |
| `--cobalt` | `#1F4E79` | Brand accent, primary action, inbound data, the pilot button |
| `--cobalt-deep` | `#16395A` | Accent hover/active |
| `--cobalt-tint` | `#EBF0F5` | The audit card and the Zero-Risk Pilot band |
| `--cobalt-on-dark` | `#8FB4D4` | Accent that stays legible on `--ink` surfaces |
| `--teal` | `#164E4A` | Secondary accent, outbound data, the chat's incoming answers |
| `--teal-tint` | `#E8EFEC` | Assistant bubbles, chat avatar, typing indicator and the faint teal wash in the hero gradient |
| `--line-teal` | `#D2E0D9` | Border on the chat's teal-tinted surfaces |
| `--aud-1` … `--aud-5` | `#1F2F16` `#235789` `#F3A712` `#610345` `#A4B0F5` | The five audience chips in the lede, one per team, in order. Owner-supplied, used nowhere else |
| `--sand` | `#E6E1D8` | Quiet rule/divider, the OG card's rule, the sand field in the hero |
| `--cobalt-rgb` / `--teal-rgb` / `--sand-rgb` / `--cobalt-deep-rgb` | `31,78,121` / `22,78,74` / `230,225,216` / `22,57,90` | Alpha helpers for the hero fields and the button shadows; not new colours |

Rules:

- Cobalt is the action accent and the pilot's button. Teal is the data accent: the assistant
  bubbles, outbound data and the faint teal wash in the restored hero gradient. The Zero-Risk
  Pilot is the one cobalt-tint band.
- The `--aud-*` chips are the one exception: five flat colours in the lede, supplied by the owner,
  used nowhere else, each paired with paper or ink text at 4.5:1 or better. They are labels, not accents.
- One deep band per page: the Readiness Ladder in `--ink`. The Zero-Risk Pilot is the one
  cobalt-tint band. No other section flips theme.
- Warning/semantic colour is separate from brand colour. `demo.html` keeps a distinct amber for
  warnings; never reuse the brand accent to mean "attention".
- Nothing outside this block hardcodes a brand colour. The alpha helpers (`--ink-rgb`,
  `--cobalt-rgb`, `--cobalt-deep-rgb`, `--teal-rgb`, `--sand-rgb`) are the same colours, not new
  ones. The `theme-color` meta value is the one literal that cannot reference a custom property.
  The ladder's paper-on-ink alphas are the `--paper` value.

## Type

| Role | Family | Notes |
| --- | --- | --- |
| Display | Fraunces (`opsz` 9-144, `SOFT` 30) | `h1`, `h2`, and metric figures |
| Hand | Caveat 400-700 | the hero lead only |
| Body / UI | Inter 400-600 | everything else |
| Figures | Inter, `font-variant-numeric: tabular-nums` | prices and tables. The illustrative case figures are Fraunces display |

Scale (desktop, quoted at the 16 px default root): `h1` clamp(2.25rem, 5.4vw, 3.875rem) / 1.08 /
-0.02em; `h2` clamp(1.5625rem, 3.1vw, 2.375rem) / 1.12; `h3` 1.125rem/600 Inter; body 1rem/1.7;
small 0.875rem; label 0.6875rem uppercase `.1em`. Two exceptions, both briefed: the hero proof line
sits at 0.9375rem/600 in `--ink` rather than 0.84375rem/500 in `--ink-2`, and the diagram's column
captions sit at 0.8125rem/700 in `--ink` rather than 0.6875rem/600 in `--ink-3`.

Every size is in `rem` and the page carries `<meta name="text-scale" content="scale">`, so the whole
scale follows a reader who has set a larger text size at OS level; nothing sets the root font size.
The fluid bounds keep a rem term for the same reason. Two things stay in px on purpose: the hero
diagram's `font:` label shorthands and the figures' numerals, which are SVG user units inside fixed
geometry, and both are repeated as HTML text. Verified at a 32 px root: no horizontal scroll, no
clipped text at 1200 px or 390 px wide.

The hero's one coloured word, `work`, is roman Fraunces in the old cobalt-to-teal gradient with a
hand-drawn underline. A forced-colors fallback restores CanvasText and the underline. Fraunces is
loaded in roman only, so no italic is requested and no synthetic slant is produced.

Both webfont stacks start with a metric-matched fallback (`Inter fallback`, `Fraunces fallback`) in
`@font-face` with `size-adjust`, `ascent-override` and `descent-override` taken from canvas
measurements (Inter: x-height .55, ascent .97, descent .24; Fraunces .44/.98/.26; Arial .52/.91/.21;
Georgia .48/.92/.22). With the woff2 blocked, every measured block now occupies exactly the same
height as with it loaded — the 30 px jump in the hero paragraph and the 22 px jump in a figure caption
are both zero. `font-size-adjust` is set per stack as well, for the case where `local()` misses and the
stack falls through to `system-ui`.

Fraunces is restricted to display sizes on purpose. Set below ~20px it loses the optical sizing that
makes it worth loading, and the page starts to look like every other LLM-redesigned site.

**One hand-written face, briefed by the owner:** the hero lead (`Don't know where to start?`) is
Caveat 600 at 25px in `--ink`. It is the only place on the page that speaks as the owner rather than
as the interface, which is why it is allowed to break the two-face rule. Caveat runs small for its em
and slants already, so 25px lands at roughly the optical size of 22px in Fraunces, and no italic or
`opsz` is applied. It sits at the top of the fold, i.e. inside the hero's LCP region, so it is
`font-display: swap` like the rest; the Latin subset is 75 KB and the Latin-ext subset is added only
if a page ever needs those glyphs.

**Accepted trade-off:** the Impeccable detector flags both faces as "overused" (Inter, Fraunces).
That is recorded, not ignored. They stay because Fraunces and Inter were the incumbent brand choice
made deliberately, the brief wins over a saturation default, and swapping the face would invalidate
every measurement in this file. If the site is ever rebranded, change the face here first.

## Space, shape, depth

- 8 px base. Section padding 96 px desktop / 64 px mobile. Container 1120 px. The nav is
  `--nav-h: 4rem` rather than a fixed 64 px, so the sticky offset, the scroll padding and the hero's
  top gap all follow a reader who has scaled their text.
- `--r: 6px` for cards, buttons, inputs and tags. The hero panel is the one 12px exception; pills
  use full radius. `--r-bubble: 16px` is reserved for the message bubbles in the chat mock, which
  are speech, not surfaces. No other radius.
- Below the hero, borders do the work. The hero is the exception: the raised panel, the primary
  button and the contact form carry soft ink or cobalt shadows. The sticky nav and the
  mobile menu use the same overlay shadow.
- The hero panel is the one raised card: the old cobalt-tint/teal-tint/white/paper-2 gradient,
  a 12px radius, a two-layer ink shadow and a 1s fade from 0.5s. The contact form is a paper card
  with a 1px shadow. The other sections below the hero are borders-first.
- The hero is the authored exception: gradient text on `work`, three blurred colour fields, a
  gradient action and a raised panel. The sections below the hero keep the flat, border-first rule.
- The contact form is the one input surface: fields sit on `--paper-2` inside a `--paper` card with
  the shared `--r`, a `--line-2` hairline and a 2 px `--cobalt` focus ring with 1 px offset. Labels
  stay above their field at 0.8125rem/600; placeholders are not used, because a placeholder disappears
  the moment someone types.
- A field says it is wrong in two ways at once: the border doubles (a 1 px inset ring, so nothing
  reflows) and a message with an alert icon appears under the field. The state is the browser's own
  `:user-invalid`, so nothing turns red before the visitor has typed or tried to submit; the script
  mirrors that into `aria-invalid`, points `aria-describedby` at the message only while it is shown,
  and reads the message once through a visually hidden polite region on blur. The three required
  fields carry a `· required` marker that is `aria-hidden` (the `required` attribute already
  announces it), and the submit button stays enabled so the browser can run that validation. Its status line is `role="status"` and `aria-live="polite"`, teal on
  success, ink on failure — no new colour token is introduced for the error state.

## Motion

CSS transitions and animations only, plus one IntersectionObserver for reveals. No animation library.

| Token | Value |
| --- | --- |
| `--e-out` | `cubic-bezier(.16,1,.3,1)` |
| `--e-in-out` | `cubic-bezier(.65,0,.35,1)` |
| durations | tap 140 ms, state 240 ms, reveal 480 ms, hero cascade 1.5 s |

- Only `transform`, `opacity`, `box-shadow`, `offset-distance`, `stroke-dashoffset` and the colour of
  a `stroke` or a `fill` animate.
- The three figures move only under the pointer, with one authored exception: `stack` squares its
  pile once as it enters the viewport, which is a reveal rather than a loop. Their state changes run
  0.26 s on `--e-out`.
- Reveals fire once, on entry, with a 60 ms stagger.
- Motivated only: hierarchy, sequence, feedback or state change. The hero's blurred fields, arrow,
  panel fade and diagram, plus the chat rotation, are the loops. Everything else reveals once.
- The hero assembles once, on load: each headline line, the supporting line, the actions and the
  proof checks, then the diagram panel fades in from 0.5 s over 1 s — a 0.05 s to 1.5 s cascade. The
  headline took the pill's opening slot (0.05 s / 0.17 s / 0.29 s) when the pill was removed, so the
  page still starts assembling immediately. That is
  the page's one authored entrance; every other section only reveals on entry.
- The hero arrow draws itself as the actions land (`stroke-dashoffset` on a `pathLength="100"` path,
  0.6 s for the shaft, then 0.34 s for the head), then nudges 4 px towards the button on a 2.8 s loop.
  That loop is kept because the button is the page's only commercial action. Under reduced motion the
  arrow is drawn at full length and stopped.
- The three blurred fields drift on 22–32 s alternating cycles, and stop under reduced motion.
- The headline is fixed: `We put AI engineering / to work on the business / you already run.` The one
  coloured word, `work`, carries the cobalt-to-teal gradient and a hand-drawn underline that draws
  once after the line lands (1.1 s, 0.9 s delay) and does not loop. There is no rotating noun, no
  hidden canonical copy and no second phrase for a crawler to concatenate.
- The hero diagram runs a 10.5 s cycle and reads one lane at a time: the inbound rail marches, a token
  with a soft halo travels it, the agent's ring pulses, the outbound rail draws, the result pops in.
  Lanes 2 and 3 reuse the same keyframes with a different `animation-name`. Off screen, or in a hidden
  tab, every animation inside it is paused.
- The chat mock plays a transcript back when it comes into view, then rotates to the next use case two
  seconds after that conversation finishes, and loops. Every line lives in the markup, so the playback
  is decoration: with JavaScript off, or under reduced motion, and before it scrolls into view, the
  transcript renders complete and static.
- The blurred fields, the arrow nudge, the hero diagram and the chat rotation are the loops that
  move without the visitor asking. The use-case rotation holds while the pointer or
  keyboard focus is inside the window or the window is off screen, it stops for good the moment the
  visitor chooses a use case, and it never starts under `prefers-reduced-motion`. The typing dots run
  only while visible.
- The use cases are switched with native radio inputs and `:has()`, not with script, so the switcher
  works with JavaScript disabled. Panels share one grid cell, so the window never changes height when
  the conversation changes; the swap is a 300 ms cross-fade, and the outgoing panel is
  `visibility: hidden` once it has faded, so it leaves the accessibility tree.
- The primary button and the dashboard screenshot lift 2 px on hover; the button keeps its gradient
  at rest and goes cobalt-deep on hover. The hero panel and the form carry their shadows at rest.
- Under `prefers-reduced-motion: reduce`: nothing moves. Reveals render visible, the blurred fields
  stop, the panel is visible, the accent underline is drawn at full length, the hero
  artwork presents a fully drawn still frame, the chat stops typing, the figure lifts and the hover
  lifts are removed, and `scroll-behavior` goes back to `auto`. This is handled component by
  component; there is deliberately no global `animation-duration: .01ms` override, because collapsing
  every duration makes discrete state changes fire inside other work. Colour transitions are kept:
  they carry meaning (focus, hover, the lit tread) and moving nothing is the point.
- `window.addEventListener('scroll', ...)` is banned. Use IntersectionObserver.

## Disclosure

- Expanding something uses native `<details>` / `<summary>`. No script, keyboard support for free,
  and the hidden text stays in the DOM for search and for visitors with JavaScript off.
- The `<summary>` carries the whole header row: rung number, title, one-line description, chevron.
- The chevron rotating 180° is the only motion a disclosure has: `details[open] > summary .chev`.
- The Readiness Ladder's six rungs are one exclusive accordion (`name="rung"`), so opening a rung
  closes the previous one where the browser supports it, and allows more than one where it does not.
- What opens under a rung is always the same three things: what it looks like, what staying there
  costs, and the named next step with its published price.

## Iconography

Inline SVG icons only, drawn on a 24 px grid at 1.6 stroke, sized 20 px in body copy. No emoji
anywhere: they render differently on every OS and read as filler. An icon used more than once is
defined as a `<symbol>` in the existing defs block at the top of `<body>` and referenced with
`<use>`; the chat mock's set follows that rule. The favicon (`img/favicon.svg`) is the canonical
brand icon: the nav, footer, legal page, 404 page, OG card and `Organization` logo use it. The bare
`#mark` symbol survives only in the chat avatar. Static brand artwork lives in `img/`. Two exceptions.
The hero arrow is an annotation stroke, not an icon: 52 × 36 at 2 px, drawn to sit beside the
hand-written lead, and `aria-hidden` because the button it points at is labelled already. And the
hero diagram is inline in the page, because the page owns its loop (pausing it off screen), its
reduced-motion still frame, and its labels as real text. Below 1024 px that diagram is replaced by
the same three examples as a list, because a diagram drawn on a 1000-unit grid scaled into a narrow
column puts its labels under the legibility floor. The three axonometric figures under Figures are
inline for the same reason: the page owns their pointer handling, their reduced-motion still and their
read-outs.

## Figures

Three axonometric figures carry the sections that had no picture: `stack` beside the lede, `stairs`
in the Readiness Ladder band, and `rail` in the How we work column. They are drawn to one rule set,
borrowed from Hairline (`hairline.lucasmarkes.com`): one object, one idea, one gesture, and the
pointer as the only input.

- **Axonometric, not perspective.** Every figure is inline SVG on a 480 × 384 grid drawn with both
  horizontal axes at 30° (`x·cos30 − y·cos30`, `(x + y)/2 − z`), so every face is a parallelogram,
  parallel edges stay parallel, and depth is measured rather than imitated. The geometry is generated
  once and pasted in as absolute coordinates: no build step, no runtime projection.
- **Faces, not outlines.** Every face is filled with the plate colour and stroked at 1 px with
  `vector-effect: non-scaling-stroke`, so the drawing keeps a hairline from a 390 px phone to the
  1120 px container and hidden geometry stays hidden. `--fig-mid` is a front or top face, `--fig-lo`
  recedes (sides, ground, week rules), `--fig-hi` is the top page of the pile, and `--fig-lit` —
  `--cobalt` on paper, `--cobalt-on-dark` in the ink band — is the only colour: the tread or the bar
  the pointer or the list has chosen. `--fig-tint` fills that face. No new token exists; the band
  re-points the same custom properties, which is how the stairs invert without a second stylesheet.
- **The pointer is the only input, and no figure loops.** `stack` squares its pile once as it comes
  into view (2.6 s, cancelled the moment the pointer arrives), then follows the pointer's x between
  the loose and the squared position of all eight sheets while the rules fade in on the top page.
  `stairs` lifts the tread under the pointer and takes its resting state from the rung the accordion
  has open, so the drawing follows the list. `rail` lifts the nearest bar and reads out its weeks.
- **The caption is the figure, and its own width decides how it sits.** `.fig` is
  `container-type: inline-size`: under 24 rem the read-out drops below the caption instead of
  squeezing it, whatever the viewport is doing.
- **The caption is the figure.** Each `<figure>` ends in a `figcaption`: one sentence of real copy,
  and a `fig-read` read-out the script updates (`6 of 8 squared`, `Rung 4 · Predictive Intelligence`,
  `Pilot / PoC · weeks 2–6`). The read-out is `aria-hidden`, because it repeats the caption and the
  drawing's `desc`, and a changing label a screen reader cannot act on is noise.
- **Numbers are part of the drawing.** The six treads and the five bars are numbered in Inter 600 at
  15 units, which lands near 12 px in the narrowest column, so no width hides them.
- **Every figure holds with JavaScript off.** The pile is annotated in its loose position, no tread or
  bar is lit, and the captions still say what they are; the script only adds the pointer, the read-out
  and the accordion's state.
- **Reduced motion gets the still drawing.** Nothing starts itself: the pile rests as the loose stack
  the caption describes, and the other two still answer the pointer.

## Measurement UI

- **The consent card is a card, not a wall.** It is fixed to the bottom-left on desktop and to the
  bottom edge on mobile, paper with a hairline border and the same 6 px radius as the form; never a
  full-screen overlay, never a modal that traps focus. It is inserted as the first child of `<body>`
  so its two buttons are the first stops in the tab order, while `position: fixed` keeps it out of
  the layout and off the CLS score. It has no close button: a choice is required, and "No thanks"
  is as prominent as "Allow analytics" in weight, if not in colour.
- **The footer "Privacy settings" control is a quiet text button**, not a badge or a second banner.
  It appears once analytics is configured and reopens the same card, so withdrawing consent costs
  one click.
- **A/B changes are pre-paint.** `js/ab.js` writes `data-ab-<key>` to `<html>` before the body is
  parsed. Structural variants are CSS selectors on that attribute; copy above the fold is kept
  invisible for at most 1.2 s while it is swapped. A test must not use a scroll listener to show or
  hide itself; the mobile sticky CTA uses IntersectionObserver sentinels, per the rule above.
- **A test may change wording, order or disclosure, never the offer.** Prices, the zero-risk pilot
  and the claims in the case studies stay true in every arm. Headings, `<title>` and meta
  descriptions are not test targets: changing them by arm is cloaking and splits SEO signals.
- **`?ab=preview` is for the owner, not for visitors.** Its panel is dark ink, sits over the page,
  and is reachable only by query string. It must never ship a visible "test" label to a normal
  visitor.

## Accessibility floor

- Body text contrast at or above 4.5:1 against its background; large text at or above 3:1.
- One `h1` per page, headings in order.
- Every interactive element reachable and visible on `:focus-visible`.
- Decorative artwork is `aria-hidden` or carries `role="img"` with a `<title>` and `<desc>`.
- Content is complete and readable with JavaScript disabled.
