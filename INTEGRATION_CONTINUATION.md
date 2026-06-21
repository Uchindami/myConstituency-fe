# Backend Integration Continuation

This is the frontend-side handoff for the myConstituency backend integration.
Complete and commit one phase at a time.

## Completed

- Phase 1: backend exposes constituency boundary GeoJSON, centroid, wards, and
  registration-centre records through the GraphQL constituency profile.
- Phase 2: frontend server-side GraphQL transport, active-boundary pagination,
  real landing/search data, slug links, explicit unavailable states, and host/
  Docker URL examples.
- Phase 3: real slug-based constituency profiles, current/historic
  parliamentary contests, candidate/chart adapters, backend boundary geometry,
  wards, registration centres, and removal of mock/static map fallback.
- Performance Phase 3: landing, backend-filtered directory search, and
  constituency detail now use one bounded GraphQL HTTP operation each. Search
  pagination uses `q` and `page` URL parameters, and detail consumes the
  consolidated `constituencyElectionHistory` read model instead of querying
  every election and contest separately.

## Performance Verification

- Focused tests assert one GraphQL HTTP operation for landing, search, and
  constituency detail.
- The isolated updated backend returned zero GraphQL failures and one request
  per workflow across three runs.
- The isolated benchmark used one database connection with Redis unavailable;
  its multi-second latency is a contention baseline, not a production SLO
  result. Repeat warm-cache load tests with the normal pool and on the release
  VPS before setting SLOs.

## Remaining

1. Add the frontend production Dockerfile and a Docker-development path while
   preserving direct host development.
2. Add uniquely named myConstituency API, worker, and frontend services to
   `server-infra`, sharing Redis with an app-specific key prefix and using no
   Postgres container.
3. Add nginx host placeholders, validate shared compose, refresh runbooks, and
   run production-equivalent smoke tests.

## Runtime URLs

| Mode                                    | `MYCONSTITUENCY_BACKEND_GRAPHQL_URL`         |
| --------------------------------------- | -------------------------------------------- |
| Host development                        | `http://127.0.0.1:8080/graphql`              |
| Docker frontend to host-exposed backend | `http://host.docker.internal:8080/graphql`   |
| Production shared compose               | `http://myconstituency-backend:8080/graphql` |

Production is Docker-only. Qwik SSR calls the internal GraphQL URL; nginx may
also expose the API publicly for Postman and external consumers.

## Guardrails

- Never silently substitute mock civic records when GraphQL fails.
- Use constituency slugs in public URLs and keep boundary-set context in API
  queries.
- Do not query Supabase civic tables directly from the frontend.
- Do not serialize national GeoJSON through Qwik route-loader state.
- Keep the backend request ID and public GraphQL error code available for
  diagnostics without exposing internal errors.
