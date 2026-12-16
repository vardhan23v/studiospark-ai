# Design direction — StudioSpark AI

Four STARR-linked skills inspected (official repos cloned read-only; STARR repo unmodified):

1. **frontend-skill** (`vardhan23v/frontend-skill`, `create-frontend` v4) — primary workflow:
   class **A. New**; stack = user brief first (Next.js App Router + TS strict + Tailwind v4 +
   Lucide), Groq key behind a server Route Handler (backend boundary); **Dusk (dark)** theme
   derived with the brief’s charcoal + amber; states (loading/error/empty/success) on the async
   view; verification in code/types/build/tests/browser/visual/a11y/delivery categories.
2. **UI/UX Pro Max** (`nextlevelbuilder/ui-ux-pro-max-skill`) — ran its `search.py
   --design-system "music film studio creative tool dark cinematic"`. Adopted: Dark Mode (OLED)
   style, priority rules (contrast 4.5:1, 44px targets, visible focus, reduced motion, no emoji
   icons, semantic tokens, mobile-first/no h-scroll, errors near fields). **Rejected with reason:**
   its indigo/purple palette (`#1E1B4B`/`#4338CA`) and Righteous/Poppins pairing — the brief pins
   “no purple, amber accent, elegant typography”, and the skill itself states recommendations
   never override user/repo rules. Palette/fonts therefore stay brief-pinned.
3. **Taste Skill** (`Leonxlnx/taste-skill` / design-taste-frontend 2.5) — applied its applicable
   principles for a software/workspace surface: kind = software (internal tool, its own UI is the
   hero), equal left/right content edges (single 7xl container rhythm), one main action per view
   (“Generate Ideas”), hover press/lift micro-interactions, plain product-voice copy, no fake
   stats/testimonials/decorative gradients. Its browser finish-gate (needs Chrome) was not run —
   no Chrome/Chromium on this machine — so gate/visual verification is reported as not run, not passed.
4. **Impeccable** (`pbakaus/impeccable` v4.13) — Mode: **Operate** (task tool; scanability +
   restraint over expression). Ran `impeccable context` (no PRODUCT.md — incumbent design
   preserved as refinement, not replaced) and read `reference/craft-floor.md` before editing:
   border-only elevation, no one-sided bars, no gradient text, balanced headings
   (`text-balance`, tracking −0.02em), browser surfaces themed (caret, selection, scrollbars),
   controls name their action. Detector run after edits (see report).

## Tokens (as shipped, `app/globals.css`)

- Background `#111010`, surface `#1b1a18`, muted `#26231f`, foreground warm white `#f4eee5`,
  muted-foreground `#b3a893`, border `#38342e`, input `#7a7264`, primary amber `#e8a33d`
  (foreground `#211406`), accent burnt orange `#d97742` (fill/large only), ring `#f2b96b`.
- Type: Fraunces (display) + Albert Sans (body), self-hosted via `next/font`.
- Radii 10/14/20px; motion minimal: 200ms transitions, `rise` on panels, toast-in; all
  collapsed under `prefers-reduced-motion`.
- Alternatives considered: Brass (charcoal+gold, sharper — reads luxury/finance) and Midnight
  (technical dev-tool feel) — rejected for a warm creative-studio tool.

## Redesign round 2 (user-requested new design, all four skills re-applied)

Impeccable Mode is still **Operate**, but per its “redesign replaces” rule the incumbent look
was treated as evidence, not preserved: full-width cinematic masthead with oversized balanced
Fraunces headline + factual credits-style spec table (10 titles / 3 thumbnails / 1 description /
1 caption — product truth, not fake metrics); the form became a warm paper **Production brief**
sheet (`.brief-sheet`: scoped cream tokens, sharp 6px corners, light `color-scheme`) set against
the dark results workspace — the script-page-vs-screen contrast is the identity. Taste: one
type-led moment (the masthead), equal container edges, no decoration without a job. UI/UX Pro
Max priorities re-checked (contrast in both schemes, 44px targets, visible focus with a
darkened amber ring on cream). Verified by fresh 1440×900 + 390×844 renders; detector `[]`.

## Refinement round 3 (critique: cream sheet disconnected, hero oversized, workspace narrow)

Round-2’s cream sheet was reverted: **one dark token system everywhere** (form = elevated
charcoal surface integrated with results, `.brief-sheet` deleted). Compact masthead
(≤3.4rem, tighter padding), workspace widened to 1440px with `lg:px-10`, balanced columns
(380px brief / fluid results; 320px two-column from `md`), designed empty state listing the
deliverables, editor-like description surface. Verified by fresh renders; detector `[]`.
