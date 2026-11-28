# Web platform assessment — briatti.com

**Scope.** `index.html` (the page), `js/ab.js`, `js/tracking.js`, `css/experiments.css`, plus the
demo page where the same scripts load. Assessed 2026-11-28 against the Modern Web Guidance corpus
(211 guides, `modern-web-guidance` 2026_11_16). Findings are graded **Major** (a user-facing
accessibility or correctness gap, or a rule the guide marks as mandatory), **Minor** (a real but
tolerable gap), or **Note** (worth knowing, no action implied). Every claim below was checked against
the file and line cited, and the contrast and timing numbers are measured, not assumed.

**Method.** Read the guides that govern what this page actually does — `motion`, `accordion`,
`required-field-feedback`, `respect-os-text-scale`, `visually-stable-font-fallbacks`,
`defer-rendering-heavy-content`, `state-aware-sticky-headers`, `scroll-entry-exit-effects`,
`optimize-image-priority`, `deprioritize-background-fetches`, `flicker-free-client-side-ab-testing`,
`size-aware-styling`, `improve-text-layout-and-legibility`, `contrast-color` — then grepped the page
for each API the guide requires and loaded it in headless Chrome to measure FCP, LCP, CLS, DOM size
and transfer. Coverage limit: 197 guides were not reviewed, including `tabs`, `carousel`, `dialog`,
`dark-mode`, `privacy` and `security`; the chat switcher and the disclosure patterns were checked
against `accordion` only.

---

## Scorecard

| # | Area | Guide | Grade |
|---|---|---|---|
| F1 | Type doesn't follow OS text scaling | `respect-os-text-scale` | **Major** |
| F2 | No metric-stable font fallback | `visually-stable-font-fallbacks` | **Major** |
| F3 | Form: no field-level error state or ARIA sync | `required-field-feedback` | **Major** |
| F4 | Focused elements can sit under the sticky nav | `state-aware-sticky-headers` | **Major** |
| F5 | Reduced motion: global `0.01ms` override | `motion` | Minor |
| F6 | Three parser-blocking head scripts + 1.2 s copy cover | `flicker-free-client-side-ab-testing` | Minor |
| F7 | Analytics fetch not deprioritised | `deprioritize-background-fetches` | Minor |
| F8 | 12,172 px document renders in one pass | `defer-rendering-heavy-content` | Minor |
| F9 | No `text-wrap` typography pass | `improve-text-layout-and-legibility` | Minor |
| F10 | Layout keyed to viewport, not container | `size-aware-styling` | Minor |
| F11 | Chip text colour hard-coded per background | `contrast-color` | Note |
| — | Contrast, landmarks, accordion, images, live region, figures | see below | Pass |

---

## Remediation (done 2026-11-28)

| # | Grade | Status | What changed / why not |
|---|---|---|---|
| F1 | Major | **Fixed** | `meta text-scale`, 95 `font-size` declarations converted to rem, `--nav-h` to 4rem, root size untouched |
| F2 | Major | **Fixed** | `@font-face` fallbacks with measured `size-adjust`/overrides; `font-size-adjust` per stack |
| F3 | Major | **Fixed** | `:user-invalid` + per-field messages, `aria-invalid`/`aria-describedby` bridge, polite announcer, required markers |
| F4 | Major | **Fixed** | `scroll-padding-top` on the scrollport; the two `scroll-margin-top` offsets removed |
| F5 | Minor | **Fixed** | global `0.01ms` override deleted; final states and colour-only transitions per component |
| F6 | Minor | **Kept, reasoning corrected** | HTTP/2 fetches the three scripts in parallel, and the copy swap cannot happen before the body exists, so the cover is the documented fallback rather than a hack |
| F7 | Minor | **Fixed** | `priority: 'low'` on the ingest fetch |
| F8 | Minor | **Declined, measured** | A/B under 4× CPU throttle: layout 0.197 → 0.199 s, recalc 0.200 → 0.201 s, task 0.658 → 0.662 s; placeholder height off by 20 % |
| F9 | Minor | **Fixed** | `text-wrap: balance` on h2/h3, `pretty` on p/li |
| F10 | Minor | **Partly fixed** | `.fig` is a size container and stacks its caption under 24 rem; page-level breakpoints stay viewport-based on purpose |
| F11 | Note | **No change** | chip colours are static and measure 7.25:1 – 13.74:1 |

**F1 evidence.** At a 32 px root — what the opt-in does when a reader has scaled text — the page has no
horizontal overflow and no clipped text at 1200 px or 390 px wide, and the document grows from
12,164 px to 21,561 px (desktop) and 42,282 px (mobile) rather than staying put. The only elements
that report clipped content are the chat sidebar's use-case labels, which ellipsize by design.

**F2 evidence.** Blocking `*.woff2` and comparing rendered heights of four blocks:

| Block | fallback before | fallback after | webfont | shift before → after |
|---|---|---|---|---|
| hero sub (Inter) | 148.4 px | 118.8 px | 118.8 px | 29.6 px → **0** |
| figure caption (Inter) | 64.8 px | 86.4 px | 86.4 px | 21.6 px → **0** |
| hero h1 (Fraunces) | 205.8 px | 205.8 px | 205.8 px | 0 → 0 |
| rung title (Fraunces) | 28.9 px | 28.9 px | 28.9 px | 0 → 0 |

`font-size-adjust` alone moved nothing: every block sets a unitless line-height, so its line boxes
follow the font size rather than the x-height. The metric-matched `@font-face` fallbacks are what close
the gap.

**F3 evidence.** A trusted click on the enabled submit button with every field empty: focus lands on
`#cf-name`, `aria-invalid="true"`, `aria-describedby="cf-name-error"`, the message renders, and the
polite region reads *"Name: Your name is required."* on blur. Typing a name clears its message and its
`aria-invalid`; ticking the terms box clears the fourth. The messages first lost to `#contact p` on
specificity and rendered centred in `--ink-2` at 17 px; they are now `#contact .contact-form
.field-error`, left-aligned at 13 px in `--ink`.

**F8 evidence.** Three runs per arm, with the document response rewritten at the network layer so both
arms are real loads (`content-visibility` computed as `auto` in the variant only):

| Metric (median) | baseline | with `content-visibility` |
|---|---|---|
| layout duration | 0.197 s | 0.199 s |
| style recalc | 0.200 s | 0.201 s |
| main-thread task time | 0.658 s | 0.662 s |
| `#faq` height (placeholder) | 910 px | 1094 px |

The page's rendering cost is the hero and the chat mock, not the six lower sections, and that 20 %
placeholder error is exactly the anchor-jump risk the guide tells you to test for. Not worth it on a
1,134-node document.

---

## F1 — Type does not follow the reader's text-size setting · **Major**

> The findings below describe the page **as found**. The Remediation table above records what happened
> to each one.

**Guide** `respect-os-text-scale`: *"DO NOT Override the Root Font Size"*; fluid type *"MAY use
viewport-relative units … provided that font sizes also include a font-relative component such as
`rem` or `em`"*; *"Avoid sizing text exclusively with viewport units"*.

**Page.** `index.html:345` sets `body { font-size: 16px }`, and every display size is px/vw with no
rem term: `h1` `clamp(34px, 5.2vw, 58px)` (374), hero `clamp(36px, 5.4vw, 62px)` (514), `h2`
`clamp(25px, 3.1vw, 38px)` (375), statement `clamp(22px, 2.6vw, 31px)` (680), case figure
`clamp(24px, 3vw, 36px)` (963). There is no `meta name="text-scale"`. The in-figure numbers in the
three SVG drawings are `15` viewBox units (`font-size: 15px` in SVG space), so they scale with the
drawing, not the reader.

**Impact.** A reader who sets a larger font size at OS level gets the same 16 px page: nothing
follows the preference, and the fixed sizes override the inherited base. Browser zoom still works,
so this is not a WCAG failure by itself, but it is precisely the setting the guide exists for.

**Fix.** Add `<meta name="text-scale" content="scale">`; drop the `body` px base and let it inherit;
rewrite the four fluid clamps to carry a rem term, e.g.
`font-size: clamp(2.125rem, 1rem + 3.2vw, 3.875rem)`. Leave the SVG numerals alone (they are part of
a drawing, and the read-outs repeat them in HTML).

---

## F2 — Font swap has no metric stability · **Major**

**Guide** `visually-stable-font-fallbacks`: *"MANDATORY: Normalize the font size based on the primary
font's x-height… `font-size-adjust: from-font`"* — because the fallback's dimensions differ *"even if
both are set to the same font-size"*.

**Page.** Three variable faces are preloaded and swapped (`index.html:30-32`, `@font-face` at
`255-302`, all `font-display: swap`); `font-size-adjust` appears nowhere, and the fallbacks are
Georgia and system-ui, whose x-heights differ markedly from Fraunces and Inter.

**Impact.** Every block of text reflows when the woff2 lands: a measurable CLS risk on a page whose
hero headline is the largest above-fold text, and worse over a real connection than the 0 ms I
measured locally (CLS 0, everything cached in 200 ms). The guide's own remedy is one declaration.

**Fix.** `body { font-size-adjust: from-font }` (fallbacks: `size-adjust` / `ascent-override` on a
fallback `@font-face` for engines without it). Verify by devtools-blocking `fonts/*.woff2` and
watching the headline's line boxes.

---

## F3 — The contact form has no field-level error state · **Major**

**Guide** `required-field-feedback`: *"Only highlight empty required fields AFTER the user interacts
with them …"*, *"MANDATORY: Provide multiple indicators (border shift + helper text/icon) to avoid
color-only state communication"*, and *"MANDATORY: Because `:user-invalid` is a visual state, you
MUST provide a JavaScript bridge to sync `aria-invalid="true"`"*.

**Page.** The form (`2191`) marks `name`, `email` and `message` `required` (`2204`, `2208`, `2224`)
and has exactly one result region: `.form-status[role=status][aria-live=polite]` (`2245`), which
reports the *relay's* outcome. Greps for `:user-invalid` and `aria-invalid` return nothing; there is
no per-field message, no `data-error` link, and no invalid styling. On a failed submit the browser
shows its own bubble; after the JS intercept, an empty field's feedback is nothing at all.

**Impact.** A screen-reader user who submits with a missing field hears the status line only if the
request was sent — a validation problem is silent. Colour is not the only channel because there is no
colour channel at all, which is worse: no feedback.

**Fix.** Per-field error element + `data-error`, the guide's `aria-invalid` sync and one polite
announcer (its §3 script, ~40 lines), with `input:user-invalid` styling and error text. Keep the
submit enabled — the page already does, which is what makes `:user-invalid` fire on submit.

---

## F4 — The sticky nav can obscure a focused element · **Major**

**Guide** `state-aware-sticky-headers`: *"Add `scroll-padding-top` to the scrollport and set the value
to be equal or greater than the sticky element's height… adhering to WCAG 2.4.11 Focus Not Obscured"*.

**Page.** `section { scroll-margin-top: calc(var(--nav-h) + 16px) }` (`362`) and the same on `.offer`
(`691`) handle *anchor* navigation, but `scroll-padding-top` is absent, so the browser's own
scroll-into-view for keyboard focus still parks the target under the 64 px nav.

**Impact.** Tabbing to a field or a link just below the fold can leave it hidden behind the bar.
Cheap to fix and easy to regress, so worth a comment.

**Fix.** `html { scroll-padding-top: calc(var(--nav-h) + 16px) }` (keep the `scroll-margin-top` for
sections — the two are complementary).

---

## F5 — Reduced motion: the global `0.01ms` nuke · **Minor**

**Guide** `motion`: *"DO NOT globally apply `animation-duration: 0.01ms;` as it can cause certain
animations to become more jarring. Instead, handle reduced motion on a case-by-case basis"*.

**Page.** `index.html:1235-1240` does exactly that (`* { animation-duration: .01ms !important }`).
The page already has the correct pattern beside it — the hero block at `663` states explicit final
values instead of collapsing durations — and the figures gate their one self-running moment on
`no-preference` (`2517`). So the global rule is redundant *and* the thing the guide forbids.

**Fix.** Delete the universal duration override; extend the `663` block to cover the remaining
transitions that move (arrow nudge, panel fade, chat dots) and leave colour transitions alone.

---

## F6 — Three parser-blocking head scripts, plus a copy cover · **Minor**

**Guide** `flicker-free-client-side-ab-testing`: *"Place the experimentation script in the document
`<head>`… keep the experimentation script small and fast… DO NOT combine `blocking="render"` with
legacy anti-flicker snippets"*; the anti-flicker timeout is documented only as a fallback.

**Page.** `analytics.config.js` (1.1 KB), `experiments.config.js` (4.6 KB) and `ab.js` (21.7 KB) load
as three serial parser-blocking scripts (`1257-1259`) — together the render-blocking stub the guide
warns must stay small. On top of that, `html.ab-copy-pending [data-ab-eager] { color: transparent }`
(`css/experiments.css:17`, armed at `js/ab.js:259` and timed out at `1200 ms`, `ab.js:33`) hides
above-fold labels until the swap runs.

**Impact.** A render-blocking phase before first paint. It is smaller than it first looks: the three
files are same-origin and GitHub Pages serves HTTP/2, so the preload scanner fetches them in parallel —
one round trip, not three — and together they are 27.4 KB.

**Outcome: kept, reasoning corrected.** The cover cannot be replaced by the guide's preferred
`blocking="render"`, because the copy swap needs the body to exist: it runs at `DOMContentLoaded`, which
is later than first paint on a 167 KB document. So a cover over `[data-ab-eager]` is the guide's own
documented fallback, and a narrow one — text colour only, layout intact, 1.2 s cap. Merging the configs
into `ab.js` would save one request and cost the documented place to paste the token and add an
experiment; not worth it at this size. Revisit if `ab.js` grows or the page gains a third blocking file.

---

## F7 — Analytics fetch competes with page work · **Minor**

**Guide** `deprioritize-background-fetches`: *"DO use `priority: 'low'` for analytics, beacons, or
telemetry data"*.

**Page.** `js/tracking.js:155` posts to `eu.i.posthog.com` with `keepalive: true` (good — that is the
beacon-on-unload part) but no `priority`. Consent-gated, first-party, one request per event.

**Fix.** Add `priority: 'low'` to the init object. One line; unsupported browsers ignore it.

---

## F8 — A 12,172 px document renders in one pass · **Minor**

**Guide** `defer-rendering-heavy-content`: *"MANDATORY: Apply `content-visibility: auto` to each of
these off-screen elements… MUST pair with `contain-intrinsic-size`… Failure to do so forces the
browser to collapse the element to 0px height, causing severe layout shifting"*.

**Page.** `content-visibility` and `contain-intrinsic-size` appear nowhere. Measured document height
12,172 px with 1,134 nodes — ten sections, of which the last six (`#examples`, `#faq`, `#pilot`,
`#about`, `#contact`, footer) are never visible before a scroll.

**Impact.** Layout and paint work for six unseen sections at load, on a page whose DOM is otherwise
lean. Real but modest on a fast machine; matters on a mid-range phone.

**Outcome: declined, measured.** The A/B in the Remediation section above showed no gain — layout
0.197 s → 0.199 s, recalc 0.200 s → 0.201 s, task 0.658 s → 0.662 s under a 4× CPU throttle — and the
`contain-intrinsic-size` estimate that the guide mandates was 20 % off (910 px estimated for a 1,094 px
section), which is the anchor-jump and scrollbar-jump risk it also warns about. The cost on this page
is the hero and the chat mock, not six static sections. Worth revisiting only if the DOM passes a few
thousand nodes.

---

## F9 — No wrapping refinements · **Minor**

**Guide** `improve-text-layout-and-legibility`: `balance` for short blocks such as headings, `pretty`
for paragraphs and list items.

**Page.** No `text-wrap` anywhere. Headings wrap greedily (`"The AI Readiness Ladder"`,
`"Your first build, at no cost"`), and the 40–60-word paragraphs in the offers and cases leave
runts (`"proposal."`, `"person."` in the current render).

**Fix.** `h2, h3 { text-wrap: balance }` and `p, li { text-wrap: pretty }` — progressive enhancement,
ignored where unsupported. The hero `h1` is three manual lines and must stay out of it.

---

## F10 — Components that decide by viewport, not by their own width · **Minor**

**Guide** `size-aware-styling`: *"Size-aware styling allows components to change their layout or
appearance based on the space available to them, rather than the size of the whole screen"*.

**Page.** No `container-type` or `@container`; the offers grid, the demo rows and the new figure
columns all switch at viewport widths. The three figures now live in a 396–447 px column on desktop
and full width on mobile, yet their `figcaption` (caption + read-out, `flex-wrap`) and the ladder /
process columns respond to the viewport.

**Impact.** Not a defect today — the breakpoints were chosen from the viewport — but it is the reason
the ladder grid needed a bespoke collapse rule at 900 px (`ladder-figure` plus explicit
`grid-column` resets). A container query would make each figure self-contained and let it be moved
between columns without touching breakpoints.

**Fix.** `figure.fig { container-type: inline-size }` and switch the caption to stacked above ~26rem
of its own width; same for `.offers` with a named container.

---

## F11 — Chip text colour is hard-coded per background · **Note**

**Guide** `contrast-color`: mandatory only where the background is *"variable or dynamically
injected"*. The `--aud-1…5` chips (`index.html:446-448`) are owner-supplied but static, and I measured
every pair: 7.25:1 – 13.74:1, all pass. Not a finding — but the colours come from a brand board and
could change, so `color: contrast-color(var(--aud-n))` would carry the guarantee forward (Baseline
2026-04, so today it needs the documented fallback).

---

## What already conforms

- **`accessibility`** — skip link (`1273`), landmarks (`nav`/`main`/`footer`), one `h1` (`1308`),
  labelled controls, `:focus-visible` ring (`352`), decorative SVG `aria-hidden`, every inline
  drawing `role="img"` with `<title>`+`<desc>` (`1337`, `1441`, `1532`, and the rail figure),
  `role="status" aria-live="polite"` for the form result.
- **Contrast** — measured, 22 pairs, all pass (appendix). `--ink-3` on `--paper-2` is 5.08:1, so
  captions survive the alternate background; the band's `paper@.72` on ink is 9.30:1.
- **`accordion`** — `details`/`summary` with no heading inside `summary`, no arrow-key JS, no
  roving `tabindex`; exclusivity via `name="rung"` (`1589`).
- **`optimize-image-priority`** — the only large image is below the fold, `loading="lazy"` with
  intrinsic `width`/`height` (`1703`); the LCP is text, so `fetchpriority` is correctly absent.
- **`state-aware-sticky-headers` / `scroll-entry-exit-effects`** — the nav's IntersectionObserver
  sentinel (`2678-2684`) is literally the guide's documented fallback for browsers without
  `scroll-state` queries, and the reveal observer is the documented fallback for scroll-driven
  animation. Both are the right choice for today's Baseline; neither reaches for a scroll listener.
- **`forms`** — labels, `autocomplete`, `required`, separate consent checkbox, honeypot, no
  Enter-to-submit trap in the textarea.
- **Figures** — `touch-action: pan-y` so the pointer work never hijacks a vertical swipe; hit
  targets scoped to visible faces; hover is redundant with the caption, the `desc` and the list, so
  there is no keyboard-only path to lose.
- **`motion`** (partially) — reduced motion is honoured everywhere, the figures' one self-running
  moment is gated on `no-preference`, and nothing loops on a scroll listener.

## Deliberate deviations

- **Exclusive accordion.** The guide says *"Avoid exclusive accordions"*. The ladder bands use one
  on purpose (fixed band height, and the drawing mirrors the open row). Documented in `DESIGN.md`;
  the FAQ accordion is non-exclusive.
- **No dark scheme.** `dark-mode` is not required by any brief here and the palette is a paper brand.
- **Hover-only figure interaction.** Fine because every fact the drawings show is in text, but the
  captions say *"Point at a tread"* on touch devices, where nothing happens. Copy nit, not a defect.
- **The hero animates its own LCP text.** Measured LCP candidate was `p.cta-alt` at 200 ms, not the
  `h1` — consistent with the headline arriving by transform (compositor-only) rather than a new
  paint. Worth confirming with field data before treating it as a finding.

---

## Original plan (followed in this order; F8 declined after measuring)

| Order | Item | Effort | Why first |
|---|---|---|---|
| 1 | F4 `scroll-padding-top` | 1 line | WCAG 2.4.11, zero risk |
| 2 | F7 `priority: 'low'` | 1 line | free |
| 3 | F2 `font-size-adjust` | 1 line + test | CLS on the largest text |
| 4 | F5 delete the global reduced-motion override | ~20 lines | the guide's only hard "DO NOT" |
| 5 | F3 form error states + ARIA sync | ~40 lines | biggest accessibility win |
| 6 | F1 rem/`text-scale` conversion | medium | 4 clamps + base size |
| 7 | F6 consolidate head scripts, drop the cover | medium | FCP |
| 8 | F9 `text-wrap` | 2 lines | free typographic quality |
| 9 | F8 `content-visibility` | careful | measure, then test anchors and focus |
| 10 | F10 container queries | refactor | pays off next time a figure moves |

---

## Appendix — measurements

**Contrast** (WCAG 2.x, minimum 4.5:1 for text, 3:1 for UI/large text). All pass.

| Pair | Ratio |
|---|---|
| ink on paper / paper on ink | 17.30 |
| ink-2 on paper (body) | 7.68 |
| ink-3 on paper | 5.36 |
| ink-3 on paper-2 | 5.08 |
| cobalt on paper / on tint | 8.37 / 7.56 |
| teal on teal-tint | 8.09 |
| paper@72% on ink (band caption) | 9.30 |
| paper@60% on ink (band read-out) | 6.81 |
| white on cobalt (button) | 8.66 |
| cobalt-on-dark on ink (lit stairs) | 8.23 |
| aud chips | 7.25 – 13.74 |
| hairlines `--line` / `--line-2` on paper | 1.22 / 1.34 (non-text) |

**Load** (headless Chrome, localhost, cold cache, 1440×900). Indicative, not field data.

| Metric | Value |
|---|---|
| FCP / LCP | 200 ms / 200 ms |
| CLS | 0 |
| DOM nodes | 1,134 |
| Document height | 12,172 px |
| Requests / transfer | 10 / ~300 KB |
| of which fonts | 3 files, ~239 KB |
| Single document | 167 KB, of which ~60 KB is the inline stylesheet |

---

## Follow-ups this pass did not take

| Item | Why it is still open |
|---|---|
| `demo.html` keeps the same global `0.01ms` reduced-motion override (`demo.html:426`) | It is that page's only reduce handling, across a dashboard with many transitions: it needs its own pass, not a deletion |
| Merging the three head scripts into one | The config files are the documented place to paste the PostHog token and add an experiment; over HTTP/2 the three fetches overlap, so the win is small and the workflow cost is real |
| `contrast-color()` for the `--aud-*` chips | Static, owner-supplied colours that already measure 7.25:1 – 13.74:1; worth it only if the palette becomes configurable |
| The hero animating its own LCP text | The measured LCP candidate is `p.cta-alt`, not the `h1`; confirm with field data before changing a briefed entrance |
