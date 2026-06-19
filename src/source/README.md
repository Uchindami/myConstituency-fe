# Source Types

Generated GraphQL source types should live here when code generation is
introduced. Supabase remains limited to authentication/session concerns; civic
data is read through the Rust GraphQL service.

The current integration uses explicit backend response types in
`src/lib/civic-api.server.ts` and frontend-normalized domain types in
`src/lib/civic-types.ts`.
