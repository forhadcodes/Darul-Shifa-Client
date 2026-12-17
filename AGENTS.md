# AGENTS.md — Darul Shifa Doctor Portal

## Identity
- Rebrand of the CareSync reference implementation. Monorepo, token-efficient.
- Client: Next.js App Router + TypeScript + Tailwind CSS v4 + ShadCN UI + Framer Motion + Lucide-React + Sonner.
- Server: Express + TypeScript + MongoDB Atlas (native `mongodb` driver) + Zod.
- Auth: Better Auth on client (MongoDB adapter, Google OAuth, JWT plugin) + `jose` remote JWKS verification on server.
- Payments: Stripe (Checkout Sessions + signed webhooks, test mode). AI: `@google/genai` (Gemini).
- Deploy: client -> Vercel, server -> Render (separate targets).
- Live: https://darul-shifa.vercel.app (CONFIRM). Roles: `user`=Patient, `operator`=Doctor/Clinic, `admin`=Admin.
- Creds: admin@darulshifa.com / Admin@1234; seeded operator + patient (CONFIRM).

## Layout
```
apps/server/src/{config,db,repositories,middleware,controllers,services,routes,validators,utils,types}
apps/client/src/{app,components/{ui,layout,doctors,dashboard,chat},lib,hooks,types}
packages/shared/src/{enums,schemas,types}   <- SINGLE source of truth (import in both apps)
docs/ · .gitignore · package.json (workspaces) · tsconfig.base.json
```
- Root `.git` already exists. Workspaces: `apps/*`, `packages/*`.
- `config/db.ts` = `MongoClient` singleton from `DATABASE_URL`; `db/collections.ts` = typed `Collection<T>` handles; `db/indexes.ts` = index creation at startup. All query logic lives in `repositories/` (plain driver, no model/ODM layer). Better Auth MongoDB adapter shares the same client/cluster.

## Hard rules
- ALL source code in TypeScript (`.ts` / `.tsx`); no `.js` / `.jsx` source files. `dist/` output is generated only.
- Zero `alert()` / `confirm()` / `prompt()` -> Sonner toasts + ShadCN Dialog everywhere.
- Zero Lorem Ipsum -> realistic Bangladesh medical data (BMDC reg no., BDT fees, Dhaka clinics).
- Private routes (`/dashboard/*`, `/profile`) persist auth on reload; zero 404/504/CORS errors.
- Equal-height cards, loading skeletons, empty states, responsive layout.
- Secrets only in `.env` / `.env.local` + `.env.example`; CORS allows CLIENT_URL only, credentials: true.
- Data layer: native `mongodb` driver only (`MongoClient`, `Db`, `Collection<T>`, `ObjectId`). NO Mongoose / ODM / decorator models; all queries in `repositories/`.
- Payments: Stripe only — Checkout Sessions + signature-verified webhooks. NO SSLCommerz. All fees stored in BDT; convert to Stripe minor units (×100) at Checkout Session creation.
- ONE step per session; report only: Files created/modified · How to test · `git add ... && git commit -m "..."` + ask "reply done".

## Enums (define once in packages/shared, import everywhere)
```
role:        user | operator | admin
appointment: Pending | Confirmed | In-Progress | Completed | Cancelled
payment:     Pending | Paid | Failed | Cancelled   (display alias: Unpaid | Paid)
slot:        available | held | booked  (or isBooked boolean)
attendance:  Unmarked | Present | No-Show
mode:        In-Person | Online
```

## Collections & indexes (native `mongodb` driver)
- Better Auth collections: `user`, `session`, `account`, `verification` (MongoDB adapter).
- Plain TS domain interfaces in `src/types/` (no ODM models). Typed `Collection<T>` in `db/collections.ts`; reads/writes in `repositories/`. Use `ObjectId` for `_id`/refs; stringify only at the API boundary.
- `users`: aligns with Better Auth `user` + additionalFields (`role`, `phone`, `bio`, `isVerified`, `isSuspended`, `avatar`, `wishlist`, doctor fields: `department`, `specialtyTags`, `city`, `consultationFee`, `clinicAffiliation`, `registrationNumber`, `licenseDocUrl`, `rating`).
- Domain collections: `departments`, `clinics`, `slots`, `appointments`, `payments`, `reviews`, `supporttickets`.
- Compound index on doctor search fields (`department`, `city`, `consultationFee`, `rating`, `isVerified`); partial unique index on `slots` (`doctorId`+`date`+`startTime` where `status != "booked"`) blocks duplicate active bookings.
- `Slot`: doctorId, doctorName, clinicAffiliation, date, startTime, endTime, fee, mode, status, holdUntil.
- `Appointment`: patientId, doctorId, slotId, date, timeSlot, fee, mode, symptoms, status, attendance, prescription, consultationNotes, paymentStatus.
- `Payment`: tranId, bookingRef, patientId, doctorId, amount, currency, status, sessionId, paymentIntentId, paidAt.
- Create indexes at startup via `db/indexes.ts` (`createIndex`); never rely on lazy index creation.

## Auth (Better Auth — locked)
- Client files: `lib/auth.ts`, `lib/auth-client.ts`, `app/api/auth/[...all]/route.ts`.
- MongoDB adapter; Email/Password (min 6, 1 upper, 1 lower); Google OAuth; JWT plugin exposing `role` (`user|operator|admin`) + `status` claims.
- `additionalFields` on user: `role`, `phone`, `bio`, `isVerified`.
- JWKS endpoint: `CLIENT_URL/api/auth/jwks` (public).
- Server: verify Bearer via `jose` remote JWKS; attach `req.user {id, role, status}`; `verifyToken` -> 401; `requireRole(...roles)` -> 403; block `isSuspended`.
- Test stub: `GET /api/auth-check`.

## Database (MongoDB Atlas)
- Single Atlas cluster shared by both deploys: client (Better Auth MongoDB adapter) and server (native `mongodb` driver) use the SAME `DATABASE_URL`.
- Analytics via aggregation pipeline (`$match -> $group -> $project`) for Challenge 1 & admin.
- Verify: `GET /api/health`, seed script, analytics endpoints return real numbers.

## Deployment (separate targets)
- Local dev ports: client = 3000 (http://localhost:3000), server = 5000 (http://localhost:5000).
  Server `.env` CLIENT_URL=http://localhost:3000 so CORS + JWKS fetch work locally.
- Client: Vercel (`apps/client`) -> CLIENT_URL (https://darul-shifa.vercel.app). Better Auth handler + `/api/auth/jwks` must be publicly reachable.
- Server: Render (`apps/server`) -> SERVER_URL (Render-generated). Long-running Express, health check `GET /api/health`. CORS allows CLIENT_URL only, credentials: true.
- Client `.env.local`: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_IMGBB_KEY`, `NEXT_PUBLIC_API_URL`.
- Server `.env`: `DATABASE_URL`, `CLIENT_URL`, `PORT`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY`, `GEMINI_API_KEY`.
- Stripe: `POST /api/payments/webhook` must be publicly reachable and registered in the Stripe Dashboard (test mode). All fees stored in BDT; Checkout `unit_amount` = BDT × 100 (minor units), `currency: "bdt"`. `success_url` -> `CLIENT_URL/payment/success?session_id={CHECKOUT_SESSION_ID}`, `cancel_url` -> `CLIENT_URL/payment/cancel`.
- Order: Vercel client must be live before Render auth checks work (JWKS fetch). Private-route reload must persist auth with zero 404/504/CORS.

## API contract ([BAuth]=Better Auth client handler; rest = Express server)
Conventions: 200/201 ok · 400 Zod validation · 401 no/invalid JWT · 403 wrong role or isSuspended · 404 not found · 409 collision/overlap · 429 AI rate limit.

### [BAuth] client — `app/api/auth/[...all]/route.ts`
```
POST /api/auth/sign-up/email     public {name,email,password(6+,1U,1L),role,image}
POST /api/auth/sign-in/email     public {email,password}       (blocked if isSuspended)
POST /api/auth/sign-in/social    public {provider:"google"}
POST /api/auth/sign-out          auth
GET  /api/auth/get-session       auth   -> {user,session}
GET  /api/auth/jwks              public -> JWKS (server verifies against this)
```

### public server
```
GET  /api/health                 public -> {status:"ok",db}
GET  /api/auth-check             auth   -> {user}; 401/403 test stub (Challenge 3)
GET  /api/doctors                public ?q&department&minFee&maxFee&location
                                        &sort=fee_asc|fee_desc|rating&page&limit
                                        -> {data,total,page,pages} (Challenge 4)
GET  /api/doctors/featured       public -> top-rated verified doctors
GET  /api/doctors/:id            public -> profile + reviews + upcoming slots
GET  /api/departments            public -> list (6 departments)
GET  /api/clinics                public -> partner clinics/diagnostics
GET  /api/slots/doctor/:id       public -> available slots grouped by date
POST /api/support                public {name,email,subject,message} -> {ticketId}
POST /api/ai/triage              public {message} -> {reply,department,urgency,
                                        disclaimer,doctors[3]}; 429 rate limit
```

### patient (user)
```
PATCH /api/users/profile         user   {name,phone,bio,avatar, ...operatorFields}
PATCH /api/wishlist/:doctorId    user   toggle -> {wishlist}
POST  /api/appointments          user   {slotId,symptoms,mode} -> appointment(Pending);
                                        409 if slot held/booked or Confirmed exists (Ch.2)
GET   /api/appointments/my       user   -> user bookings
PATCH /api/appointments/:id/cancel user  Pending only; frees slot -> Cancelled
POST  /api/payments/init         user {appointmentId} -> {checkoutUrl, sessionId};
                                 Payment(Pending), bookingRef=appointmentId, Stripe Checkout Session
GET   /api/payments/my           user   -> payment history
GET   /api/payments/:tranId/receipt user -> invoice incl. doctor BMDC reg no.
GET   /api/payments/verify       user ?session_id -> verified payment + receipt (after redirect)
POST  /api/reviews               user   {doctorId,rating,comment}; completed visits only
```

### operator (isVerified required for slots)
```
POST  /api/slots                 operator {date,startTime,endTime,fee,mode};
                                          doctorId/name/clinic injected from token; 409 overlap
PATCH /api/slots/:id             operator edit unbooked owned slot
DELETE /api/slots/:id            operator delete unbooked owned slot
GET   /api/appointments/my       operator -> patient queue (populated)
PATCH /api/appointments/:id/status       operator {status:Confirmed|In-Progress|Completed}
PATCH /api/appointments/:id/attendance   operator {attendance:Present|No-Show}
PATCH /api/appointments/:id/prescription operator {prescription,consultationNotes}
GET   /api/analytics/operator    operator -> {totalRevenue,monthlyVolume,avgRating} (Ch.1)
```

### admin
```
GET   /api/admin/doctors         admin pending/all + licenseDocUrl, registrationNumber
PATCH /api/admin/doctors/:id/verify admin {isVerified} approve/reject
PATCH /api/admin/users/:id/status admin {isSuspended|role}
GET   /api/admin/bookings        admin all bookings
GET   /api/admin/transactions    admin all payment records
POST  /api/admin/departments     admin {name,...} create
PATCH /api/admin/departments/:id admin update
DELETE /api/admin/departments/:id admin delete
GET   /api/analytics/admin       admin -> {totalRevenue,totalUsers,
                                          activeAppointments,topSpecialties}
```

### Stripe callbacks (public; verify `Stripe-Signature` with `STRIPE_WEBHOOK_SECRET`)
```
POST /api/payments/webhook       -> checkout.session.completed: Payment Paid, Appointment
                                    Confirmed, Slot booked;
                                    payment_intent.payment_failed: Payment Failed;
                                    checkout.session.expired: Payment Cancelled (hold cleaner frees slot)
```
Checkout redirects straight to client `/payment/success?session_id=...` and `/payment/cancel`; the success page calls `/api/payments/verify`.

### background
```
services/holdCleaner.ts  setInterval releases expired held slots -> available (Render)
```

## 4 graded challenges
1. Aggregation pipeline: total revenue, monthly volume, avg rating, top specialties.
2. Slot collision & double-booking prevention: 409, verify no Confirmed booking for doctor/date/slot.
3. Role-based token middleware: jose JWKS verify -> 401/403.
4. Compound query + pagination + filtering: skip/limit, `{data,total,page,pages}`.

## Build roadmap: 30 steps -> 32 commits (12 server + 20 client; min 12/20)
Execute ONE step per session. Terse report; user runs the git command, replies "done".

### Part 1 — Server `apps/server` (Steps 1–12 = 12 commits)
1. **Monorepo + server base** — root workspaces, tsconfig.base.json, .gitignore, `packages/shared` (enums/zod/types), Express+TS, config/env.ts (Zod), config/db.ts (MongoClient), db/collections.ts + db/indexes.ts, Helmet, CORS(CLIENT_URL+credentials), Morgan, error handler, GET /api/health, .env.example. [S1]
2. **MongoDB collections & indexes** — plain TS interfaces + typed collections in db/, indexes in db/indexes.ts (compound doctor search + partial unique slot), repositories/; no Mongoose. [S2]
3. **JWKS auth & role middleware (Challenge 3)** — jose remote JWKS from CLIENT_URL/api/auth/jwks, verifyToken->401, requireRole(...roles)->403, block isSuspended, GET /api/auth-check. [S3]
4. **Bangladesh seed script** — admin@darulshifa.com/Admin@1234, 1 operator, 1 patient, 6 departments, 5 Dhaka clinics, 12 verified doctors (BMDC reg no., BDT fees), slots, reviews, testimonials. [S4]
5. **Doctor search & pagination (Challenge 4)** — GET /api/doctors (compound filter/sort/skip-limit -> {data,total,page,pages}), /featured, /:id, /departments, /clinics. [S5]
6. **Operator slots & overlap guard** — POST/PATCH/DELETE /api/slots (inject doctorId/name/clinic from token, 409 overlap), public GET /api/slots/doctor/:id, holdCleaner. [S6]
7. **Atomic booking (Challenge 2)** — POST /api/appointments hold slot (10-min holdUntil), 409 on held/booked/Confirmed, GET /my, PATCH /:id/cancel frees slot. [S7]
8. **Operator queue actions** — PATCH /:id/status (Confirmed->In-Progress->Completed), /attendance (Present|No-Show), /prescription (prescription + consultationNotes). [S8]
9. **Stripe payments** — /init (Checkout Session, BDT ×100 -> {checkoutUrl, sessionId}), /webhook (Stripe-Signature verify; Paid + Confirmed + booked on checkout.session.completed; Failed on payment_failed; Cancelled on expired), /verify, /my, /:tranId/receipt (BMDC on invoice). [S9]
10. **Aggregation analytics (Challenge 1)** — GET /api/analytics/operator ($match->$group->$project, $lookup ratings), /admin (revenue, users, active, top specialties). [S10]
11. **Admin + profile + wishlist + reviews + support** — /api/admin/* (verify, approve/reject, suspend, roles, dept CRUD, bookings, transactions), PATCH /api/users/profile, /wishlist/:doctorId, POST /reviews (completed only), POST /support->ticketId. [S11]
12. **AI triage + server README** — POST /api/ai/triage (Gemini, rate limit 429, {reply,department,urgency,disclaimer,doctors[3]}), server README. [S12]

### Part 2 — Client `apps/client` (Steps 13–30 = 20 commits)
13. **Next.js base + theme + Sonner** — App Router, TS, Tailwind v4, ShadCN UI, Framer Motion, Lucide, Sonner, light/dark persisted in localStorage (no flash), lib/api.ts (Bearer), .env.example. [C1]
14. **Better Auth setup** — lib/auth.ts, lib/auth-client.ts, app/api/auth/[...all]/route.ts; MongoDB adapter, email/password (6+,1U,1L), Google OAuth, JWT plugin role+status, additionalFields(role,phone,bio,isVerified). [C2]
15. **Login/Register + reload-safe guards** — /login (Google + toast), /register (role selector, strict password), middleware.ts + session hydration for /dashboard/* and /profile, zero flicker. [C3]
16. **Navbar** — logo + medical icon, links, theme toggle, auth dropdown (Dashboard/Appointments/Profile/Logout), mobile drawer. [C4]
17. **Footer** — brand, disclaimer, copyright, quick links, X logo inline SVG. [C5]
18. **Home top** — Framer Motion hero + quick search -> /doctors?q&location; featured specialists from /api/doctors/featured with skeletons. [C6]
19. **Home bottom** — department cards, 4-step How It Works, trust metrics + testimonial slider. [C7]
20. **Doctors catalog /doctors** — filters (search/dept/fee/location/sort/reset), equal-height cards, verified badge, wishlist heart, server pagination. [C8]
21. **Doctor profile /doctors/[id]** — credentials, BMDC, reviews, slots by date, booking modal (symptoms -> /api/appointments -> /api/payments/init), 409 toast + slot refresh. [C9]
22. **Clinics & How It Works** — /clinics (clinics/departments from APIs), /how-it-works (patient/specialist guide, telehealth vs in-person, FAQs). [C10]
23. **About, Contact, 404** — /about (vision, advisory board, standards), /contact (ticket form -> ticketId toast, hotlines, map iframe), not-found.tsx. [C11]
24. **Payment callbacks** — /payment/success reads session_id -> GET /api/payments/verify -> receipt + PDF invoice button + dashboard link, /fail, /cancel (status + retry). [C12]
25. **AI Assistant /ai-assistant** — chat UI -> /api/ai/triage, typing indicator, symptom chips, department/urgency badges, doctor cards, disclaimer banner. [C13]
26. **Profile /profile** — update name/phone/bio, ImgBB avatar; operator credentials + license upload for admin verification. [C14]
27. **Patient dashboard** — /dashboard/layout.tsx role sidebar + guard, /dashboard/patient: appointments (status badges, cancel, prescription modal, review modal), wishlist, payment history + PDF receipt. [C15]
28. **Operator dashboard** — /dashboard/operator: slot CRUD form + 409 toast, patient queue (attendance, status, prescription modal). [C16]
29. **Operator analytics + Admin dashboard** — analytics tab (revenue chart, rating) [C17]; /dashboard/admin (doctor verification, suspend/roles, dept CRUD, bookings, transactions, global analytics) [C18].
30. **PDF + polish + client README** — lib/pdfGenerator.ts (invoice + notes) [C19]; zero alerts/Lorem, mobile polish, client README (live URL, repos, creds, features, setup) [C20].

## Branding (reddish — NOT green/teal)
- Name: Darul Shifa Doctor Portal. Logo: maroon/red shield + stethoscope + medical cross + leaf (`images/Logo.jpg`).
- Palette: primary `#8B1A1A` deep maroon · accent `#E86A5C` coral · surface `#FFF8F6` warm white · text `#2A1A1A` dark charcoal.
- Voice: compassionate, clinical, Bangladesh-focused.

## Final checklist (100% score guard)
- Global search: zero `alert(` / `confirm(` / `prompt(`; zero Lorem Ipsum.
- Reload `/dashboard/admin`, `/dashboard/operator`, `/dashboard/patient` -> auth persists, zero 404/CORS.
- Live creds work and are documented: admin@darulshifa.com / Admin@1234 + seeded operator/patient.
- `.env` / `.env.local` + `.env.example` present; secrets not committed.
- >=12 server commits and >=20 client commits.
