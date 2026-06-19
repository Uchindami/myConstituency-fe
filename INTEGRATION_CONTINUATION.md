# Backend Integration Continuation

This is the frontend-side handoff for the myConstituency backend integration.
Complete and commit one phase at a time.

## Completed

- Phase 1: backend exposes constituency boundary GeoJSON, centroid, wards, and
  registration-centre records through the GraphQL constituency profile.
- Phase 2: frontend server-side GraphQL transport, active-boundary pagination,
  real landing/search data, slug links, explicit unavailable states, and host/
  Docker URL examples.

## Remaining

1. Replace the constituency detail loader and mock domain types with a real
   backend profile model.
2. Feed real election contests/results into candidate cards and charts; render
   honest empty states where presidential or local-government imports do not
   yet exist.
3. Build a selected-constituency MapLibre `FeatureCollection` from backend
   GeoJSON and remove `public/geo/constituency-samples.geojson`.
4. Add the frontend production Dockerfile and a Docker-development path while
   preserving direct host development.
5. Add uniquely named myConstituency API, worker, and frontend services to
   `server-infra`, sharing Redis with an app-specific key prefix and using no
   Postgres container.
6. Add nginx host placeholders, validate shared compose, refresh runbooks, and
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
