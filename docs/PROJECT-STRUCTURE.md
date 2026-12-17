# Darul Shifa Doctor Portal — Project Structure

Reference doc for all 30 steps. Read this instead of re-explaining layout in prompts.
Rules: `AGENTS.md`. Prompt list: `PROMPTS.md`. Shared enums/Zod/types: `packages/shared/src`.

## Current status

- **Steps 1–3 committed** (`7b7bb66`): monorepo, shared package, server base/types, models, JWKS auth middleware, `/api/auth-check`.
- **Uncommitted WIP** (not from this scaffold): `apps/server/src/seed.ts` (Step 4), `package.json` edits, `package-lock.json`.
- **Scaffolded only** (folders + `.gitkeep`): `apps/client/**` (Step 13 starts here) and server `controllers/ services/ validators/ utils/ types/`.

## Tree

```
darul-shifa-doctor-portal/
├── AGENTS.md · PROMPTS.md · tsconfig.base.json · package.json · package-lock.json · .gitignore
├── docs/PROJECT-STRUCTURE.md
├── images/Logo.jpg
├── apps/
│   ├── server/                  # @darul-shifa/server — Express + TS + Mongoose + Zod (Render)
│   │   ├── package.json · tsconfig.json · .env.example
│   │   └── src/
│   │       ├── config/          # ✓ env.ts, db.ts
│   │       ├── models/          # ✓ User, Department, Clinic, Slot, Appointment, Payment, Review, SupportTicket
│   │       ├── middleware/      # ✓ auth.ts (verifyToken, requireRole), error.ts
│   │       ├── routes/          # ✓ authCheck.routes.ts → <feature>.routes.ts + index.ts
│   │       ├── controllers/     # <feature>.controller.ts
│   │       ├── services/        # <feature>.service.ts, holdCleaner.ts, sslcommerz.ts, gemini.ts
│   │       ├── validators/      # <feature>.schema.ts (Zod from @darul-shifa/shared)
│   │       ├── utils/           # ApiError.ts, asyncHandler.ts
│   │       ├── types/           # express.d.ts (req.user augmentation)
│   │       └── app.ts ✓ · server.ts ✓ · seed.ts (WIP)
│   └── client/                  # @darul-shifa/client — Next.js App Router + Tailwind v4 + shadcn/ui (Vercel)
│       ├── public/images/       # Logo.jpg + static assets
│       └── src/
│           ├── middleware.ts    # route protection for /dashboard/*, /profile
│           ├── app/
│           │   ├── layout.tsx · page.tsx · globals.css · not-found.tsx · loading.tsx · error.tsx
│           │   ├── (auth)/login, (auth)/register
│           │   ├── doctors/page.tsx, doctors/[id]/page.tsx
│           │   ├── clinics/ · how-it-works/ · about/ · contact/
│           │   ├── ai-assistant/ · profile/
│           │   ├── payment/{success,fail,cancel}/page.tsx
│           │   ├── dashboard/{layout.tsx, patient/, operator/, admin/}
│           │   └── api/auth/[...all]/route.ts     # Better Auth handler + /jwks
│           ├── components/
│           │   ├── ui/          # shadcn primitives (button, dialog, dropdown-menu, ...)
│           │   ├── layout/      # Navbar, Footer, DashboardShell, ThemeToggle, Logo
│           │   ├── home/        # Hero, DepartmentGrid, HowItWorks, TrustMetrics, Testimonials
│           │   ├── doctors/     # DoctorCard, DoctorFilters, SlotPicker, BookingModal, ReviewList
│           │   ├── shared/      # StatusBadge, EmptyState, SectionHeading, Pagination, ConfirmDialog, DataTable, StatCard
│           │   ├── providers/   # ThemeProvider, AuthProvider
│           │   ├── profile/     # ProfileForm, CredentialsForm, AvatarUploader
│           │   ├── payment/     # ReceiptCard, PaymentStatus
│           │   ├── chat/        # ChatWindow, MessageBubble, SymptomChips, DoctorSuggestion, DisclaimerBanner
│           │   └── dashboard/{patient,operator,admin}/
│           ├── lib/             # api.ts (only fetch layer), auth.ts, auth-client.ts, pdfGenerator.ts, imgbb.ts, utils.ts, constants.ts
│           ├── hooks/           # useSessionUser, useDebounce, useQuery
│           └── types/           # client-only view types (re-export domain types from shared)
└── packages/
    └── shared/                  # @darul-shifa/shared — single source of truth (builds to dist/)
        └── src/
            ├── enums.ts ✓ · index.ts ✓
            ├── schemas/index.ts ✓
            └── types/index.ts ✓
```

## Imports, aliases & naming

- Shared code: import from `@darul-shifa/shared` (workspace package). Root scripts build it first.
- Server is NodeNext ESM (`"type": "module"`): relative imports **must end in `.js`** (`'../middleware/auth.js'`).
- Shared code must run in both Node ESM and Next's bundler: constants/enums, Zod schemas, TS types only — no Node APIs, no Mongoose.
- Client alias (configured in Step 13): `@/*` → `apps/client/src/*`.
- Root scripts: `npm run dev:server` · `build:server` · `start:server` · `seed`.
- Models: `PascalCase.ts`. Other server files: `<feature>.<layer>.ts`. React components: `PascalCase.tsx`; shadcn `ui/` files: kebab-case.

## Layering

**Server:** `route` (wiring + middleware only) → `controller` (req/res, HTTP codes) → `service` (business logic, DB, transactions) → `model`. Zod schemas live in `validators/`, composed from shared. Errors thrown as `ApiError`, formatted by `middleware/error.ts`.

**Client:** `lib/api.ts` is the **only** place `fetch` is called: attaches Bearer JWT from Better Auth, parses errors, typed generics. Pages compose components. Public reads (home, doctors, clinics) in Server Components; interactive lists/actions in client components via `lib/api.ts`. No `alert/confirm/prompt` (ConfirmDialog + Sonner). No DaisyUI (shadcn/ui + Radix). Branding: maroon `#8B1A1A` / coral `#E86A5C`.

## Reusable component catalog (build once, import everywhere)

| Component | Used by |
|---|---|
| `shared/StatusBadge` | appointment/payment/slot/attendance statuses everywhere (single status→variant map) |
| `shared/ConfirmDialog` | cancel booking, delete slot/dept, suspend user |
| `shared/EmptyState` / `shared/Pagination` | every list/table |
| `shared/DataTable` + `shared/StatCard` | patient payments, operator queue/slots, admin bookings/transactions, analytics |
| `layout/Navbar` `Footer` `DashboardShell` `ThemeToggle` `Logo` | all pages / `dashboard/layout.tsx` |
| `doctors/DoctorCard` | home featured, `/doctors` catalog, wishlist, AI suggestions |
| `doctors/DoctorFilters` | `/doctors` |
| `doctors/SlotPicker` + `BookingModal` | `/doctors/[id]` |
| `home/Hero` `DepartmentGrid` `HowItWorks` `TrustMetrics` `Testimonials` | home |
| `profile/ProfileForm` `CredentialsForm` `AvatarUploader` | `/profile` |
| `payment/ReceiptCard` | `/payment/success` |
| `chat/ChatWindow` + subcomponents | `/ai-assistant` |
| `dashboard/patient/*` | `/dashboard/patient` (appointments, wishlist, payments, prescription/review modals) |
| `dashboard/operator/*` | `/dashboard/operator` (SlotForm, SlotTable, PatientQueue, PrescriptionForm, AnalyticsPanel) |
| `dashboard/admin/*` | `/dashboard/admin` (DoctorVerification, DepartmentCrud, BookingsTable, TransactionsTable, PlatformOverview) |

## Prompt → where code lands

| Step | Main paths |
|---|---|
| S1 ✓ | root workspace config, `packages/shared/src/*`, `apps/server/src/{config,app.ts,server.ts}` |
| S2 ✓ | `apps/server/src/models/*` |
| S3 ✓ | `apps/server/src/middleware/auth.ts`, `routes/authCheck.routes.ts` |
| S4 | `apps/server/src/seed.ts` (WIP) |
| S5 | `services/doctor.service.ts`, `controllers/doctor.controller.ts`, `routes/doctor.routes.ts` (+ departments, clinics) |
| S6 | `services/slot.service.ts`, `controllers/slot.controller.ts`, `routes/slot.routes.ts`, `validators/slot.schema.ts`, `services/holdCleaner.ts` |
| S7 | `services/appointment.service.ts`, `controllers/appointment.controller.ts`, `routes/appointment.routes.ts` |
| S8 | same 3 appointment files (operator actions) |
| S9 | `services/sslcommerz.service.ts`, `controllers/payment.controller.ts`, `routes/payment.routes.ts` |
| S10 | `services/analytics.service.ts`, `controllers/analytics.controller.ts`, `routes/analytics.routes.ts` |
| S11 | `controllers/admin.controller.ts`, `routes/admin.routes.ts`, `controllers/user.controller.ts`, `controllers/wishlist.controller.ts`, `controllers/review.controller.ts`, `controllers/support.controller.ts` + routes |
| S12 | `services/gemini.service.ts`, `controllers/ai.controller.ts`, `routes/ai.routes.ts`, `apps/server/README.md` |
| S13 | `apps/client` configs, `src/app/{layout.tsx,globals.css}`, `lib/api.ts`, `lib/utils.ts`, `components/providers/ThemeProvider.tsx`, `components/ui/*` |
| S14 | `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts` |
| S15 | `src/middleware.ts`, `src/components/providers/AuthProvider.tsx`, `src/app/(auth)/{login,register}/page.tsx` |
| S16–17 | `src/components/layout/{Navbar,Footer,ThemeToggle,Logo}.tsx` |
| S18–19 | `src/app/page.tsx`, `src/components/home/*` |
| S20 | `src/app/doctors/page.tsx`, `components/doctors/{DoctorCard,DoctorFilters}.tsx` |
| S21 | `src/app/doctors/[id]/page.tsx`, `components/doctors/{SlotPicker,BookingModal,ReviewList}.tsx` |
| S22 | `src/app/{clinics,how-it-works}/page.tsx` |
| S23 | `src/app/{about,contact}/page.tsx`, `src/app/not-found.tsx` |
| S24 | `src/app/payment/{success,fail,cancel}/page.tsx`, `components/payment/ReceiptCard.tsx` |
| S25 | `src/app/ai-assistant/page.tsx`, `components/chat/*` |
| S26 | `src/app/profile/page.tsx`, `components/profile/*`, `lib/imgbb.ts` |
| S27 | `src/app/dashboard/layout.tsx`, `dashboard/patient/page.tsx`, `components/layout/DashboardShell.tsx`, `components/dashboard/patient/*` |
| S28 | `src/app/dashboard/operator/page.tsx`, `components/dashboard/operator/*` |
| S29 | operator `AnalyticsPanel`, `src/app/dashboard/admin/page.tsx`, `components/dashboard/admin/*` |
| S30 | `src/lib/pdfGenerator.ts`, polish, `apps/client/README.md` |

## Token-burn rules

1. Enums/Zod/types: import from `@darul-shifa/shared`; never redeclare in client or server.
2. One `DoctorCard`, one `StatusBadge`, one `ConfirmDialog`, one `DataTable`, one `StatCard` — extend via props, never copy.
3. Server: route files stay thin; no DB calls in routes/controllers; rethrow `ApiError`.
4. Client: no raw `fetch` outside `lib/api.ts`; no duplicated status colors (in `StatusBadge`); page files only compose.
5. Reuse `shared/*` primitives before adding anything to `components/ui/` (only shadcn-generated primitives go there).
6. Each step edits only the paths listed above; don't touch other steps' folders.

## Deferred (created by the step that owns them)

- Step 13: `apps/client` configs (`package.json`, `tsconfig.json`, `next.config.ts`, `components.json`, `postcss.config.*`, `.env.example`).
- Env files: `apps/server/.env` and `apps/client/.env.local` are gitignored; `.env.example` files are committed.
