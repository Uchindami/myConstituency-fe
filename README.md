# myConstituency Frontend

QwikCity civic-data interface for exploring Malawi constituencies, election
history, boundary changes, voter registration, and source provenance.

## Stack

- QwikCity
- Bun
- Tailwind CSS 4
- MapLibre GL JS
- Rust GraphQL backend for civic data

## Local Development

Copy `.env.example` to `.env`, then choose the backend URL for the way the
services are running.

```bash
bun install
bun run dev -- --port 8081
```

Host frontend and host or port-exposed Docker backend:

```text
MYCONSTITUENCY_BACKEND_GRAPHQL_URL=http://127.0.0.1:8080/graphql
```

Frontend in Docker with the backend exposed on the host:

```text
MYCONSTITUENCY_BACKEND_GRAPHQL_URL=http://host.docker.internal:8080/graphql
```

Production is always Docker-based and uses the internal service name:

```text
MYCONSTITUENCY_BACKEND_GRAPHQL_URL=http://myconstituency-backend:8080/graphql
```

The URL is server-only. Do not expose it with a `PUBLIC_` or `VITE_` prefix.
Public civic reads go through Qwik route loaders and the Rust GraphQL API.

## Verification

```bash
bun test scripts/graphql-client.test.ts
bun test scripts/constituency-detail.test.ts
bun run build.types
bun run lint
bun run format.check
bun run build
```

## Integration Status

Landing, search, and constituency detail routes use the real backend API. The
detail loader resolves public slugs, combines matching current and historic
constituency contests, and preserves public error codes/request IDs. MapLibre
uses only the selected backend boundary and registration-centre points; no
static constituency GeoJSON or mock runtime fallback remains.

See `INTEGRATION_CONTINUATION.md` for the cross-repository phase checklist.
