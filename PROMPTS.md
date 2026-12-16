# Darul Shifa Doctor Portal — 30 Build Prompts

**Usage:** Paste **STEP 0** once at the start of a session. Then paste **STEP 1**, run the commit command it gives, reply **done**, paste **STEP 2**, and so on through **STEP 30**. Build ONLY the current step. Full contract lives in `AGENTS.md` at the project root.

---

## STEP 0 — Master context (paste once per session)

```
You are a senior full-stack engineer building Darul Shifa Doctor Portal (a rebrand of
CareSync). Follow AGENTS.md as the source of truth. Keep code concise and token-efficient.
Build ONLY the step I paste; never create files belonging to later steps.

Stack (monorepo):
  apps/server  = Express + TypeScript + MongoDB Atlas + Zod
  apps/client  = Next.js App Router + TypeScript + Tailwind v4 + ShadCN UI + Framer Motion
                 + Lucide-React + Sonner
  packages/shared = enums + Zod schemas + types (SINGLE source of truth, import in both)
Auth: Better Auth on client (MongoDB adapter, Google OAuth, JWT plugin with role+status
      claims, additionalFields role/phone/bio/isVerified); server verifies Bearer via
      jose remote JWKS from CLIENT_URL/api/auth/jwks.
DB: one MongoDB Atlas DATABASE_URL shared by Better Auth adapter and server Mongoose.
Payments: SSLCommerz sandbox. AI: @google/genai. Deploy: client Vercel, server Render.
Roles: user=Patient, operator=Doctor/Clinic, admin=Admin.
Enums: appointment Pending|Confirmed|In-Progress|Completed|Cancelled;
       payment Pending|Paid|Failed|Cancelled; slot available|held|booked;
       attendance Unmarked|Present|No-Show; mode In-Person|Online.
Brand (reddish): primary #8B1A1A, accent #E86A5C, surface #FFF8F6, text #2A1A1A;
       logo images/Logo.jpg (maroon shield + stethoscope + cross + leaf).
Hard rules: zero alert/confirm/prompt (use Sonner + ShadCN Dialog); zero Lorem Ipsum
       (realistic Bangladesh data, BMDC reg no., BDT fees, Dhaka clinics); private routes
       (/dashboard/*, /profile) persist auth on reload with zero 404/504/CORS; equal-height
       cards, skeletons, empty states; secrets only in .env / .env.local + .env.example;
       CORS allows CLIENT_URL only with credentials.

At the end of EVERY response output ONLY:
1) Files created/modified
2) How to test
3) Exact git add && git commit -m "..." commands, then ask:
   "Please run this commit in your terminal and reply 'done' for the next step."
```

---

## STEP 1 — Monorepo + Express base [server commit S1]

```
Build STEP 1 only. Using STEP 0 context, scaffold the monorepo root and Express server base.

Files:
  package.json (workspaces: apps/*, packages/*), tsconfig.base.json, .gitignore
  packages/shared/package.json, packages/shared/tsconfig.json,
    packages/shared/src/index.ts, src/enums.ts, src/schemas/index.ts, src/types/index.ts
  apps/server/package.json, apps/server/tsconfig.json, apps/server/.env.example
  apps/server/src/config/env.ts (Zod-validated: PORT, DATABASE_URL, CLIENT_URL, NODE_ENV)
  apps/server/src/config/db.ts (Mongoose connect), src/middleware/error.ts
  apps/server/src/app.ts (Helmet, CORS(CLIENT_URL + credentials), Morgan, routes, error handler)
  apps/server/src/server.ts (listen)

Requirements: GET /api/health -> {status:"ok", db}. shared package exports all enums,
Zod schemas and types for later steps. Scripts: dev / build / start.

Test: npm run dev -> GET /api/health returns ok.
git add . && git commit -m "server: scaffold monorepo, shared package and express base"
```

## STEP 2 — Mongoose models & indexes [S2]

```
Build STEP 2 only.

Files: apps/server/src/models/{User,Department,Clinic,Slot,Appointment,Payment,Review,SupportTicket}.ts

Requirements:
- User aligns with Better Auth `user` collection + additionalFields: role, phone, bio,
  isVerified, isSuspended, avatar, wishlist ([ObjectId]), department, specialtyTags,
  city, consultationFee, clinicAffiliation, registrationNumber, licenseDocUrl, rating.
- Slot: doctorId, doctorName, clinicAffiliation, date, startTime, endTime, fee, mode,
  status(available|held|booked), holdUntil.
- Appointment: patientId, doctorId, slotId, date, timeSlot, fee, mode, symptoms, status,
  attendance, prescription, consultationNotes, paymentStatus.
- Payment: tranId, bookingRef, patientId, doctorId, amount, status, paidAt.
- Department, Clinic, Review, SupportTicket per AGENTS.md.
- Compound index on doctor search fields (department, city, consultationFee, specialtyTags,
  isVerified). Partial unique index on Appointment {slotId:1} for active bookings.

Test: npm run build succeeds; indexes declared.
git add . && git commit -m "server: add mongoose models and indexes"
```

## STEP 3 — JWKS auth & role middleware (Challenge 3) [S3]

```
Build STEP 3 only.

Files: apps/server/src/middleware/auth.ts,
       apps/server/src/routes/authCheck.routes.ts, register in app.ts

Requirements:
- jose createRemoteJWKSet(new URL(`${CLIENT_URL}/api/auth/jwks`)); jwtVerify the Bearer token.
- Attach req.user = {id, role, status}. verifyToken -> 401 on missing/invalid token.
- requireRole(...roles) -> 403 on wrong role or isSuspended true.
- GET /api/auth-check (protected) echoes req.user for 401/403 testing.

Test: no token -> 401; valid token wrong role -> 403; correct role -> 200.
git add . && git commit -m "server: add JWKS verify and role middleware"
```

## STEP 4 — Realistic Bangladesh seed script [S4]

```
Build STEP 4 only.

Files: apps/server/src/seed.ts; add "seed" script to apps/server/package.json.

Requirements:
- Admin admin@darulshifa.com / Admin@1234; 1 operator (doctor), 1 patient.
- Insert users matching Better Auth schema; hash passwords with Better Auth's hashPassword
  (better-auth/crypto) so sign-in works. Add account records.
- 6 departments (Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics,
  General Medicine); 5 Dhaka clinics/diagnostic centers.
- 12 verified doctors with BMDC registration numbers, sample licenseDocUrl, BDT fees,
  realistic bios; upcoming slots; patient reviews; testimonials.

Test: npm run seed populates collections; counts printed.
git add . && git commit -m "server: add realistic Bangladesh seed script"
```

## STEP 5 — Doctor search & pagination (Challenge 4) [S5]

```
Build STEP 5 only.

Files: apps/server/src/routes/{doctors,departments,clinics}.routes.ts,
       apps/server/src/controllers/{doctors,departments,clinics}.controller.ts,
       apps/server/src/services/doctors.service.ts; register in app.ts.

Requirements:
- GET /api/doctors: compound filters q, department, minFee, maxFee, location;
  sort fee_asc|fee_desc|rating; server-side skip/limit -> {data,total,page,pages}.
- GET /api/doctors/featured: top-rated verified doctors.
- GET /api/doctors/:id: profile + reviews + upcoming available slots.
- GET /api/departments, GET /api/clinics.

Test: filtered query returns correct paginated shape; featured returns only verified.
git add . && git commit -m "server: add compound doctor search and pagination"
```

## STEP 6 — Operator slots & overlap guard [S6]

```
Build STEP 6 only.

Files: apps/server/src/routes/slots.routes.ts,
       apps/server/src/controllers/slots.controller.ts,
       apps/server/src/services/holdCleaner.ts; register in app.ts.

Requirements:
- POST /api/slots (operator, isVerified): {date,startTime,endTime,fee,mode}; inject
  doctorId, doctorName, clinicAffiliation from req.user (never body); 409 on overlap.
- PATCH /api/slots/:id, DELETE /api/slots/:id: only unbooked slots owned by operator.
- Public GET /api/slots/doctor/:id: available slots grouped by date.
- holdCleaner: setInterval releases expired held slots to available.

Test: create slot, duplicate overlap -> 409; public list shows available only.
git add . && git commit -m "server: add slot management with overlap guard"
```

## STEP 7 — Atomic booking & collision prevention (Challenge 2) [S7]

```
Build STEP 7 only.

Files: apps/server/src/routes/appointments.routes.ts,
       apps/server/src/controllers/appointments.controller.ts,
       apps/server/src/services/booking.service.ts; register in app.ts.

Requirements:
- POST /api/appointments (user): atomically findOneAndUpdate slot available->held with
  10-min holdUntil; reject if slot held/booked or Confirmed booking exists -> 409 clean error.
- GET /api/appointments/my: user bookings or operator patient queue (populated).
- PATCH /api/appointments/:id/cancel: user cancels Pending, frees slot to available.

Test: two concurrent bookings -> one 200, one 409; cancel frees the slot.
git add . && git commit -m "server: add atomic booking and collision prevention"
```

## STEP 8 — Operator patient queue actions [S8]

```
Build STEP 8 only.

Files: add handlers to apps/server/src/controllers/appointments.controller.ts and
       apps/server/src/routes/appointments.routes.ts.

Requirements (all operator):
- PATCH /api/appointments/:id/status: Confirmed -> In-Progress -> Completed.
- PATCH /api/appointments/:id/attendance: {attendance: Present|No-Show}.
- PATCH /api/appointments/:id/prescription: {prescription, consultationNotes} for
  downloadable patient records.

Test: operator advances status, marks attendance, saves prescription; patient cannot.
git add . && git commit -m "server: add operator consultation workflow"
```

## STEP 9 — SSLCommerz sandbox payments [S9]

```
Build STEP 9 only.

Files: apps/server/src/routes/payments.routes.ts,
       apps/server/src/controllers/payments.controller.ts,
       apps/server/src/services/sslcommerz.ts; register in app.ts.

Requirements:
- POST /api/payments/init (user): generate tranId, save Payment Pending + bookingRef
  (=appointmentId), initiate SSLCommerz session, return gateway URL.
- POST /api/payments/success/:tranId, /fail/:tranId, /cancel/:tranId, /ipn: validate via
  SSLCommerz validation API; update payment status; on success set appointment Confirmed
  and slot booked; redirect to ${CLIENT_URL}/payment/{success|fail|cancel}?tranId=...
- GET /api/payments/my (user) and GET /api/payments/:tranId/receipt (invoice incl. BMDC no.).

Test: init returns gateway URL; callback with valid tranId updates records.
git add . && git commit -m "server: integrate SSLCommerz sandbox payments"
```

## STEP 10 — Aggregation analytics (Challenge 1) [S10]

```
Build STEP 10 only.

Files: apps/server/src/routes/analytics.routes.ts,
       apps/server/src/controllers/analytics.controller.ts; register in app.ts.

Requirements:
- GET /api/analytics/operator (operator): pipeline $match doctorId from token -> $group
  -> $project -> {totalRevenue, monthlyVolume, avgRating (with $lookup on reviews)}.
- GET /api/analytics/admin (admin): {totalRevenue, totalUsers, activeAppointments,
  topSpecialties}.

Test: endpoints return numeric aggregates from seeded data.
git add . && git commit -m "server: add aggregation analytics endpoints"
```

## STEP 11 — Governance, profile, wishlist, reviews, support [S11]

```
Build STEP 11 only.

Files: apps/server/src/routes/admin.routes.ts, apps/server/src/routes/misc.routes.ts,
       controllers + validators as needed; register in app.ts.

Requirements:
- /api/admin/* (admin): list doctors (license URLs, reg numbers), approve/reject,
  toggle isVerified, suspend/reactivate, update roles, department CRUD, all bookings
  and transactions.
- PATCH /api/users/profile (auth): name, phone, bio, avatar, operator credential fields.
- PATCH /api/wishlist/:doctorId (user): toggle.
- POST /api/reviews (user): completed appointments only.
- POST /api/support: save ticket, return {ticketId}.

Test: admin approve/reject works; wishlist toggles; support returns ticketId.
git add . && git commit -m "server: add governance and utility routes"
```

## STEP 12 — AI triage endpoint + server README [S12]

```
Build STEP 12 only.

Files: apps/server/src/routes/ai.routes.ts, apps/server/src/controllers/ai.controller.ts,
       apps/server/src/services/gemini.ts, apps/server/README.md; register in app.ts.

Requirements:
- POST /api/ai/triage: @google/genai with simple in-memory rate limit (429). Return
  {reply, department, urgency, disclaimer, doctors[3]} with top 3 verified doctors in
  recommended department; flag red-flag symptoms as urgent.
- server README: summary, endpoints overview, env vars, local setup.

Test: POST with symptoms returns JSON shape; 429 after rate limit.
git add . && git commit -m "server: add Gemini triage endpoint and README"
```

## STEP 13 — Next.js base, Tailwind v4, ShadCN, theme, Sonner [C1]

```
Build STEP 13 only.

Files: apps/client/package.json, tsconfig.json, next.config.ts, postcss.config.mjs,
  .env.example, src/app/{layout.tsx,globals.css,providers.tsx}, src/app/page.tsx (placeholder),
  src/components/ui/* (Button, Card, Input, Badge, Dialog, Skeleton, Select),
  src/lib/{api.ts,utils.ts}, src/hooks/useToast.ts.

Requirements:
- App Router + TS + Tailwind v4 + ShadCN UI + Framer Motion + Lucide + Sonner toaster
  in root layout. Light/dark themes persisted in localStorage with zero reload flash.
- lib/api.ts typed fetch helper attaching Bearer JWT automatically.
- Reddish theme tokens from STEP 0.

Test: npm run dev, theme toggle persists on reload, no flash.
git add . && git commit -m "client: scaffold Next.js, ShadCN, themes and API helper"
```

## STEP 14 — Better Auth setup [C2]

```
Build STEP 14 only.

Files: apps/client/src/lib/auth.ts, src/lib/auth-client.ts,
       apps/client/src/app/api/auth/[...all]/route.ts, .env.example updates.

Requirements:
- Better Auth with MongoDB adapter; email/password (min 6, 1 uppercase, 1 lowercase);
  Google OAuth; JWT plugin exposing role (user|operator|admin) + status claims;
  additionalFields role, phone, bio, isVerified.
- JWKS available at /api/auth/jwks (public) for the server.

Test: sign-up + sign-in via Better Auth handler; /api/auth/jwks returns keys.
git add . && git commit -m "client: configure Better Auth with Google OAuth and JWT plugin"
```

## STEP 15 — Login, Register & reload-safe route protection [C3]

```
Build STEP 15 only.

Files: apps/client/src/app/(auth)/login/page.tsx, (auth)/register/page.tsx,
       apps/client/src/middleware.ts, src/components/auth/AuthProvider.tsx.

Requirements:
- /login: email/password + Google button, Sonner feedback, role-based dashboard redirect.
- /register: name, email, strict password validation, role selector (user/operator),
  profile image URL.
- middleware.ts + session hydration guarding /dashboard/* and /profile; refresh persists
  auth with zero 404/redirect flicker.

Test: register, login, refresh /dashboard/patient stays authenticated.
git add . && git commit -m "client: add login, register and reload-safe guards"
```

## STEP 16 — Responsive Navbar with role dropdown [C4]

```
Build STEP 16 only.
File: apps/client/src/components/layout/Navbar.tsx.

Logo + medical icon; links Home, Find Specialists, Clinics & Departments, How It Works,
AI Health Assistant; theme toggle; unauthenticated Login/Register; authenticated avatar,
name, role badge + dropdown (Dashboard, My Appointments / Schedule Queue, Profile Settings,
Logout with toast); mobile drawer.

Test: dropdown works, logout clears session + toast, mobile drawer opens.
git add . && git commit -m "client: build responsive navbar with role dropdown"
```

## STEP 17 — Footer with X logo & disclaimer [C5]

```
Build STEP 17 only.
File: apps/client/src/components/layout/Footer.tsx.

Brand logo, medical safety disclaimer, copyright, quick links, social links with modern
X logo as clean inline SVG.

Test: footer renders on all public pages; X logo is inline SVG.
git add . && git commit -m "client: build footer with X logo and disclaimer"
```

## STEP 18 — Home top: hero & featured specialists [C6]

```
Build STEP 18 only.
File: apps/client/src/app/page.tsx (top half).

Framer Motion animated hero + quick search (specialty/city -> /doctors?q=...&location=...);
dynamic Featured Specialists from GET /api/doctors/featured with equal-height cards and
loading skeletons.

Test: hero animates, search redirects correctly, featured cards load or skeleton shows.
git add . && git commit -m "client: build animated hero and featured specialists"
```

## STEP 19 — Home bottom: departments, how it works, trust [C7]

```
Build STEP 19 only.
File: apps/client/src/app/page.tsx (remaining sections).

Department cards (6) linking to filtered /doctors; 4-step How CareSync Works; trust metrics
banner (10,000+ Consultations, 98.4% Satisfaction) + testimonial slider.

Test: department links carry query params; slider works; equal heights.
git add . && git commit -m "client: add departments, how-it-works and trust sections"
```

## STEP 20 — Doctors catalog with filters & pagination [C8]

```
Build STEP 20 only.
File: apps/client/src/app/doctors/page.tsx (+ components/doctors/DoctorCard.tsx, Filters.tsx).

Filters: search, department dropdown, min/max BDT fee, location, sort (rating/fee asc/fee desc),
clear. Equal-height cards with verified badge, fee, rating, wishlist heart
(PATCH /api/wishlist/:id), Book Appointment link. Server pagination wired to GET /api/doctors.

Test: filters change results; pagination Previous/Next works; wishlist toggles.
git add . && git commit -m "client: build doctors catalog with filters and pagination"
```

## STEP 21 — Doctor profile & slot booking flow [C9]

```
Build STEP 21 only.
File: apps/client/src/app/doctors/[id]/page.tsx.

Profile, BMDC reg number, clinic, reviews, slots grouped by date with In-Person/Online
badges. Slot selection opens ShadCN Dialog: enter symptoms -> POST /api/appointments ->
POST /api/payments/init -> redirect to SSLCommerz. Handle 409 with Sonner error toast and
slot refresh.

Test: booking modal completes flow; simulated 409 shows toast + refresh.
git add . && git commit -m "client: build doctor profile and slot booking flow"
```

## STEP 22 — Clinics & How It Works pages [C10]

```
Build STEP 22 only.
Files: apps/client/src/app/clinics/page.tsx, apps/client/src/app/how-it-works/page.tsx.

/clinics: partner clinics, diagnostic centers, 6 departments from /api/clinics and
/api/departments with specialist lookup buttons. /how-it-works: patient & specialist
walkthrough, telehealth vs in-person, clinical FAQs.

Test: both pages load data and lookups redirect to /doctors filters.
git add . && git commit -m "client: add clinics and how-it-works pages"
```

## STEP 23 — About, Contact & custom 404 [C11]

```
Build STEP 23 only.
Files: apps/client/src/app/about/page.tsx, contact/page.tsx, not-found.tsx.

/about: vision, mission, advisory board, partner centers, verification standards.
/contact: ticket form -> POST /api/support showing ticketId in Sonner toast, hotlines,
24/7 emergency card, embedded Dhaka map iframe. Custom branded 404.

Test: contact submits and toast shows ticketId; unknown route shows branded 404.
git add . && git commit -m "client: add about, contact and custom 404"
```

## STEP 24 — Payment callback pages [C12]

```
Build STEP 24 only.
Files: apps/client/src/app/payment/success/page.tsx, fail/page.tsx, cancel/page.tsx.

/success: fetch GET /api/payments/:tranId/receipt, confirmation badge, appointment summary,
PDF invoice button (stub until STEP 30), link to patient dashboard. /fail and /cancel:
clear status, Sonner toast, retry booking button.

Test: pages read tranId and render correct status.
git add . && git commit -m "client: build payment callback pages"
```

## STEP 25 — AI Health Assistant chat [C13]

```
Build STEP 25 only.
File: apps/client/src/app/ai-assistant/page.tsx.

Chat UI calling POST /api/ai/triage; typing indicator; quick-start symptom chips; render
triage guidance, department badge, urgency indicator (urgent warning), clickable verified
doctor cards, permanent medical disclaimer banner.

Test: send symptom -> guidance + doctor cards render; urgent flag highlighted.
git add . && git commit -m "client: build AI health assistant chat"
```

## STEP 26 — Profile with ImgBB upload [C14]

```
Build STEP 26 only.
File: apps/client/src/app/profile/page.tsx (protected).

All users: update name, phone, bio, avatar via ImgBB (NEXT_PUBLIC_IMGBB_API_KEY). Operators:
Professional Credentials section: department, city, consultationFee, clinicAffiliation,
registrationNumber, licenseDocUrl via ImgBB for admin verification.

Test: avatar upload updates preview; operator fields save via PATCH /api/users/profile.
git add . && git commit -m "client: build profile with ImgBB upload and credentials"
```

## STEP 27 — Patient dashboard [C15]

```
Build STEP 27 only.
Files: apps/client/src/app/dashboard/layout.tsx, src/app/dashboard/patient/page.tsx.

Role-based sidebar + guard (reload-safe). Patient: My Appointments with status badges,
cancel Pending via Dialog, view prescription/notes Dialog, review modal for Completed;
Saved Specialists (wishlist) with booking links; Payment History table + PDF receipt button.

Test: three dashboards guard by role; cancel and review modals work.
git add . && git commit -m "client: build patient dashboard"
```

## STEP 28 — Operator dashboard: schedule & queue [C16]

```
Build STEP 28 only.
File: apps/client/src/app/dashboard/operator/page.tsx (Schedule & Queue tabs).

Schedule: slot create form (date, start/end, fee, mode) with 409 overlap toast + edit/delete
table. Queue: patient symptom logs, toggle Attendance (Present/No-Show), advance status,
Dialog to write/issue digital prescription and consultation notes.

Test: create slot, duplicate -> 409 toast; advance patient status; save prescription.
git add . && git commit -m "client: build operator schedule and queue dashboard"
```

## STEP 29 — Operator analytics + Admin dashboard [C17 & C18 — TWO commits]

```
Build STEP 29 only (two milestones).

Files: apps/client/src/app/dashboard/operator/page.tsx (analytics tab),
       apps/client/src/app/dashboard/admin/page.tsx.

Part A: Analytics & Earnings tab on operator dashboard: total revenue, monthly volume
chart, average rating from GET /api/analytics/operator.
Part B: Admin dashboard: doctor verification (license URLs, BMDC numbers, approve/reject,
verified badge, suspend/reactivate, role changes), department CRUD, all bookings,
transaction audit, global analytics from GET /api/analytics/admin.

Test: operator charts render; admin can approve a doctor and see global metrics.
git add . && git commit -m "client: add operator analytics tab"
git add . && git commit -m "client: build admin dashboard"
```

## STEP 30 — PDF generator, final polish & client README [C19 & C20 — TWO commits]

```
Build STEP 30 only (two milestones).

Files: apps/client/src/lib/pdfGenerator.ts, apps/client/README.md, polish pass.

Part A: jspdf generator for CareSync-header Consultation Invoice (appointment details,
doctor BMDC reg no., fee breakdown, payment confirmation) and Consultation Notes &
Prescription PDF; wire into patient dashboard + payment success page.
Part B: audit for zero alert/confirm/prompt, zero Lorem Ipsum, mobile responsiveness;
client README with project name, summary, live URL, client/server repo links, test
credentials (admin@darulshifa.com/Admin@1234 + seeded operator/patient), features,
tech stack, local setup.

Test: PDFs download with correct data; global search finds no alert/confirm/prompt/Lorem.
git add . && git commit -m "client: add PDF invoice and notes generator"
git add . && git commit -m "client: final polish and README"
```

---

**Done:** 30 steps → 12 server commits + 20 client commits = 32 total.
