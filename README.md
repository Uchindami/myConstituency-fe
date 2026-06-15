# myConstituency Frontend

QwikCity civic data platform for exploring Malawi constituency election
history, party dominance, ward results, boundary changes, and map-based civic
discovery.

## Stack

- QwikCity
- Bun
- Tailwind CSS 4 with project-level editorial design tokens
- Mock TypeScript data shaped from `GUIDELINES.md` until generated GraphQL
  source types are available

## Local Commands

```bash
bun install
bun dev
bun run build
bun run lint
bun run format
bun run validate.data
```

`bun run validate.data` checks the source-backed mock constituency records,
winner flags, boundary fields, source references, and GeoJSON sample coverage.

Development is local-first. Do not add CI/CD, deployment workflows, or backend
replacement code unless explicitly requested.

## Phase Plan

1. Foundation: QwikCity, Bun, Tailwind, design tokens, folders, party registry,
   and mock-data skeleton.
2. Data model and mock data: three sample constituencies, election helpers, and
   boundary version fields.
3. Landing page: hero, search input, mock location detection, recent elections,
   and browse entry.
4. Constituency detail layout: route loader, map/history panels, and selected
   year state.
5. Core visual components: party bars, candidate cards, badges, legends, and
   source display.
6. Timeline and charts: Qwik-rendered SVG with D3 calculations and browser-only
   GSAP animation.
7. Map: browser-only MapLibre with GeoJSON loaded from `public/geo`.
8. Boundary and local government: warning banners, ward results, and tripartite
   election guards.
9. Polish: accessibility summaries, reduced motion, responsive behavior,
   loading states, empty states, and source tooltips.
