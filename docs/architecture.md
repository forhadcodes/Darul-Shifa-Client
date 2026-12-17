# Architecture — Darul Shifa Doctor Portal

## Monorepo
```
apps/server/src/{config,db,repositories,middleware,controllers,services,routes,validators,utils,types}
apps/client/src/{app,components/{ui,layout,doctors,dashboard,chat},lib,hooks,types}
packages/shared/src/{enums,schemas,types}   <- single source of truth
docs/
```
Workspaces: `apps/*`, `packages/*`. All source in TypeScript (`.ts`/`.tsx`).

## Stack
- **Client**: Next.js App Router, TypeScript, Tailwind CSS v4, ShadCN UI, Framer Motion, Lucide-React, Sonner.
- **Server**: Express, TypeScript, Zod, native `mongodb` driver.
- **Auth**: Better Auth (MongoDB adapter, Google OAuth, JWT plugin) on the client; `jose` remote JWKS verification on the server.
- **Payments**: Stripe Checkout Sessions + signature-verified webhooks (test mode).
- **AI**: `@google/genai` (Gemini) for triage suggestions.

## Server layers
- `config/` — `env.ts` (Zod-validated), `db.ts` (`MongoClient` singleton).
- `db/` — `collections.ts` (typed `Collection<T>` handles), `indexes.ts` (startup `createIndex`).
- `repositories/` — all data access; no ODM/model layer.
- `middleware/` — `verifyToken` (401), `requireRole` (403), suspended-user block.
- `controllers/`, `services/`, `routes/`, `validators/`, `utils/`, `types/`.

## Request flow
1. Client obtains a Better Auth JWT (with `role` + `status` claims).
2. Express verifies Bearer token via `jose` against `CLIENT_URL/api/auth/jwks` (public).
3. `req.user = {id, role, status}`; role middleware enforces access.
4. Controller -> service -> repository -> MongoDB Atlas collection.
5. Errors normalized by the central error handler with the API status conventions.

## Deployment
- Local: client `:3000`, server `:5000`; server `CLIENT_URL=http://localhost:3000` for CORS + JWKS.
- Vercel hosts `apps/client` (Better Auth handler + `/api/auth/jwks` must be public).
- Render hosts `apps/server` (long-running Express, `GET /api/health` health check).
- CORS allows `CLIENT_URL` only, `credentials: true`. Single Atlas cluster shared by both deploys via the same `DATABASE_URL`.
- The Vercel client must be live before Render JWKS verification works.

## Graded challenges
1. Aggregation pipeline: revenue, monthly volume, avg rating, top specialties.
2. Slot collision / double-booking prevention (409 + holdUntil).
3. Role-based token middleware (401/403).
4. Compound query, filtering, sorting, pagination (`{data,total,page,pages}`).
