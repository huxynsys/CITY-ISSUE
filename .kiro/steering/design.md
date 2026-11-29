---
inclusion: fileMatch
fileMatchPattern: "src/**/*.{tsx,css}"
---
# Design rules

Look: calm, credible and confident, like a public service. Light mode only. Warm off-white surfaces, dark green actions, black text, borders and hard shadows. Reason: a civic tool must feel trustworthy to citizens and officials.

## Colour roles and tokens (defined once in `src/index.css`)
- Primary, off-white: `canvas` #F4F0EC (page) and `surface` #FFFDF6 (header, cards, fields, tables). Most of every screen.
- Secondary, dark green: `brand` #1B4332 (primary buttons, links, h1 and h2, footer band, impact band). Text on it: `on-brand` #FFFDF6.
- Accent, black: `ink` #111111 (body text, borders, hard shadow, focus ring, current nav item).
- Support: `muted` #4B5A47 (secondary text), `soft` #E2EBE3 (hover and selected tint), `line` #D8CEC6 (dividers, static card borders), `danger` #B3261E (errors only).
- Status colours are functional and fixed. Map markers use them too:
  pending `#B45309` on `#FEF3C7`, in progress `#1D4ED8` on `#DBEAFE`, resolved `#166534` on `#DCFCE7`.
- Rules: no raw hex values in components. `brand` is never body text. `pending` means report status only, never an error. `line` is decorative only, never a field border (about 1.4:1).

## Type, space, shape, motion
- Font: Montserrat Alternates, weight 500 for body and 600 for headings, loaded from our own origin through `@fontsource/montserrat-alternates`. Never from a CDN. Body 16px minimum, nothing under 12px.
- Sizes: `text-h1` clamp 2rem to 3rem, `text-display` (landing hero only) clamp 2.25rem to 4rem, `text-2xl` 25px, `text-xl` 20px, `text-lg` 18px, `text-base` 16px, `text-sm` 14px, `text-xs` 12px.
- Spacing: multiples of 4px. Card padding 16 or 24. Section gaps 48 or 64.
- Radius: only `rounded-card` (2px) and `rounded-pill` (40px).
- Shadow: `shadow-hard` and `shadow-hard-sm`, on things you can press only. Static cards are flat with a 1px `line` border.
- Motion: 200ms. No transforms, spinning or pulsing under `prefers-reduced-motion`.
- Shared class strings (buttons, field, cards, nav) live in `src/components/ui.ts`. Do not copy them into components.

## Layout
- Citizen pages: mobile-first, single column, expands at `md` and `lg`.
- Admin pages: desktop-first, table layout, collapses to cards below `md`.
- No horizontal scrolling at any width from 320px up.

## States (every interactive element and every data view)
- Interactive: default, hover, focus-visible (3px `ink` ring, `on-brand` ring inside dark bands), pressed, disabled, loading, error.
- Data views: loading (skeleton), empty (icon, one sentence, at most one primary button), error (message and "Try again"), ready. Never a blank screen.
- A page has one primary button per viewport.

## Components
- Status is always a `StatusBadge` with an icon and a text label, never colour alone.
- Errors: `danger` border or text, plus an icon and a message. `role="alert"` for errors, `role="status"` for other messages.

## Accessibility basics
- Text contrast at least 4.5:1, non-text at least 3:1. Visible focus ring on every interactive element.
- Every input has a `<label>`. Every image has `alt` text. Icon-only buttons have `aria-label`. Targets at least 44px.
- Keyboard works for forms, filters and dialogs. A skip link starts the page. Each route has its own title.
- The map has a text alternative: lat/long fields and a list of reports.
