# Agent evaluation runs

A small demo of a data-heavy internal tool, built to show product-minded frontend work:
a filterable, sortable, paginated table of AI agent evaluation runs with a detail drawer.

**Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, TanStack Query, Vitest and React Testing Library.
The "backend" is two Next.js route handlers over deterministic mock data, so the demo has no external services.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit and component tests
npm run typecheck && npm run lint && npm run build
```

## What it demonstrates

- **Every state is designed, not just the happy path.** Loading skeleton, empty state with a way out, error state with retry
  (turn on "Simulate API failure" to see it), and a dimmed table while the next page loads (`keepPreviousData`).
- **URL is the source of truth.** Search, status, benchmark, sort and page live in the query string, so views are shareable
  and the back button works. Typing is debounced.
- **Server-side filtering with TanStack Query.** Query keys include the filters; requests are cancelled with `AbortSignal`.
- **Feature flag.** The trend sparkline column is behind a flag: set `NEXT_PUBLIC_FLAG_TREND=1`, or open `/?flags=trend` on any
  deploy to preview it.
- **Accessibility.** Real `<table>` markup with `aria-sort`, a labelled search form, status shown as text as well as colour,
  a modal drawer that moves focus in, closes on Escape and returns focus, and `prefers-reduced-motion` respected for the
  skeleton pulse, the drawer animation and the fade.
- **Tests that target behaviour.** Query logic (filtering, sorting with unscored runs last, page clamping, bad URL params) and
  the states and table interactions.

## Design decisions worth talking about

- Unfinished runs have no score, so sorting by score always puts them last in both directions, and the pass rate is computed
  over finished runs only.
- Out-of-range pages are clamped by the API rather than returning an empty page.
- Drawer detail is a separate query, fetched only when a run is opened.

## Possible next steps

- Compare two runs side by side, behind another flag.
- Persist column choices; virtualise the table for very large result sets.
- Add Playwright end-to-end tests for the filter, error and drawer flows.
