# MyConstituency QwikCity Project Guideline

## Agent Rule

After every discrete change, run:

```bash
git add -A
git commit -m "<type>: <short description>"
```

Do not batch unrelated work into one commit. Commit messages must be imperative,
specific, and small.

## Product Direction

Build a QwikCity-powered civic data platform that helps Malawians understand
their constituency through maps, election history, party dominance, local
government results, boundary changes, and calm editorial data visualization.

The experience should feel like a serious civic data product, not a campaign
website.

## Tooling

- Use Bun for package management and runtime.
- Use QwikCity and Qwik-native patterns.
- Use the existing backend contract when available.
- Do not reimplement the backend.
- Do not add CI/CD, deployment workflows, or Docker deployment setup unless
  explicitly requested.

Preferred commands:

```bash
bun install
bun dev
bun run build
bun run preview
bun run lint
bun run format
```

## Verification Boundary

Do not run human-style UI tests such as clicking buttons, judging presentation,
or manually checking visual polish in a browser unless explicitly requested.
The user will perform those checks.

Use code-level and build-level verification by default: formatting, linting,
type checks, production builds, and route/content smoke checks where useful.

## Qwik Rules

Use `routeLoader$` for route-level data, `routeAction$` for form mutations,
`useSignal()` for small local state, `useStore()` only for nested reactive
state, and `useVisibleTask$()` only for browser-only functionality.

Do not fetch route data inside `useTask$`, import browser-only APIs at module
level, place MapLibre or GSAP outside `useVisibleTask$`, store large data
objects in Qwik state, or serialize full GeoJSON through loaders/signals.

## Data Rules

Use the Rust GraphQL backend for civic data. Landing and search are integrated;
remaining detail/map mocks are temporary migration inputs only and must not be used
as runtime fallback when the backend is unavailable.

Every boundary-sensitive constituency and result must include:

```ts
boundaryVersion: "pre-2022" | "2022";
```

Malawi moved from 193 constituencies to 229 constituencies after the 2022
boundary review. Show a boundary warning when comparing results across boundary
eras.

For MVP, use three sample constituencies:

- Lilongwe Msinja North.
- Blantyre South West.
- Mzimba North East.

Do not scrape or parse MEC PDFs in the first implementation unless explicitly
requested.

## Party Registry

Party colors are authoritative and must be used everywhere. Do not hardcode
party colors inside components. Use `src/data/parties.ts` and helper functions
from `src/lib/party-colors.ts`.

Unknown or minor parties should use deterministic colors derived from the party
ID or name.

## GIS and Maps

Use MapLibre GL JS, but only as browser-only code:

- Dynamically import `maplibre-gl` inside `useVisibleTask$`.
- Do not put map instances in `useStore()`.
- Clean up maps with `map.remove()`.
- Fetch selected constituency GeoJSON from the Rust GraphQL backend.
- Do not serialize or fetch the full national geometry dataset for one detail page.
- Keep map components small.

## Design System

Use a monochromatic editorial base with party-color data accents.

```css
:root {
  --font-heading: "BBC Reith Serif", Georgia, serif;
  --font-body: "BBC Reith Sans", Arial, sans-serif;
  --color-ink: #0a0a0a;
  --color-paper: #f5f0e8;
  --color-rule: #d4c9b8;
  --color-muted: #6b6560;
}
```

Use borders and typography for hierarchy. Charts and maps should be the primary
colored elements.

## Animation and Accessibility

Use D3 for calculations, Qwik for rendered HTML/SVG, and GSAP for browser-only
animation inside `useVisibleTask$`. Motion must clarify data and respect
`prefers-reduced-motion`.

The app must remain useful without animation. Use semantic HTML, accessible
button labels, alt text for candidate images, text summaries for charts, and
text equivalents for map insights.

## Implementation Phases

1. Foundation: Bun, QwikCity, Tailwind, design tokens, folders, party registry,
   and mock-data structure.
2. Data model and mock data: sample constituencies, election helpers, boundary
   version fields, and provenance fields.
3. Landing page: hero, search input, backend directory data, recent elections,
   how it works, and browse/search entry point.
4. Constituency detail layout: detail route, route loader, map/history layout,
   and selected year signal.
5. Core visual components: PartyBar, CandidateCard, CandidateImage,
   ElectionTypeBadge, PartyLegend, and SourceBadge.
6. Timeline and charts: DominanceTimeline, VoteSwingChart, D3 utilities, and
   GSAP chart animations.
7. Map: MapLibre component, GeoJSON loading, selected constituency layer,
   winner party color fill, ward outlines, and map legend.
8. Boundary and local government: BoundaryChangeBanner, LocalGovernmentResults,
   ward-level mini-bars, and tripartite election guards.
9. Polish: accessibility summaries, reduced motion, responsive improvements,
   loading states, empty states, and source tooltips.

## Final MVP Goal

The MVP should let a user open the landing page, search for a constituency, open a detail page, see a map focused on that
constituency, select election years, see winner colors update, view candidate
results, party vote share, dominance over time, local government ward results,
boundary changes, and clear data sources.
