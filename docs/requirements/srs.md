# Software Requirements Specification (SRS)

## 1. Introduction
### 1.1 Purpose
Specifies the functional and non-functional requirements for the Darul Shifa Doctor Portal, a Bangladesh-focused platform for doctor discovery, appointment booking, online/in-person consultation, and payments.

### 1.2 Scope
Next.js client (Vercel) + Express server (Render) sharing one MongoDB Atlas cluster. Three roles: patient (`user`), doctor/clinic (`operator`), admin (`admin`).

### 1.3 Definitions
- **Slot**: a doctor's bookable time window (`available`/`held`/`booked`).
- **Hold**: 10-minute reservation on a slot after booking, released by `holdCleaner`.
- **BMDC**: Bangladesh Medical and Dental Council registration number.
- **BDT**: Bangladeshi Taka; stored as fee amounts, converted to Stripe minor units (×100) at checkout.

## 2. System overview
- Client handles Better Auth (MongoDB adapter, Google OAuth, JWT plugin with `role` + `status`).
- Server verifies Bearer tokens with `jose` against the public JWKS endpoint and enforces roles.
- Data access uses the native `mongodb` driver through `config/db.ts`, `db/`, and `repositories/`.
- Payments use Stripe Checkout Sessions + signed webhooks.

## 3. Functional requirements
- **FR-1 Doctor discovery**: compound filtering, sorting, pagination; featured doctors; profile with reviews and slots.
- **FR-2 Booking**: atomic slot hold, 409 collision handling, cancellation, double-booking prevention.
- **FR-3 Payments**: Stripe Checkout init, webhook verification, payment verification, receipts with BMDC number.
- **FR-4 Dashboards**: patient (appointments, wishlist, payments), operator (slots, queue, analytics), admin (verification, users, departments, bookings, transactions, analytics).
- **FR-5 AI triage**: Gemini reply, department, urgency, disclaimer, 3 doctors; 429 rate limit.
- **FR-6 Support**: ticket submission returning `ticketId`.
- **FR-7 Auth**: sign-up/sign-in (email + Google), JWKS, role/status claims, suspension blocking.

## 4. Non-functional requirements
- **NFR-1 Security**: secrets only in env files; CORS allows `CLIENT_URL` only with credentials; JWT verification on every protected route.
- **NFR-2 Reliability**: private-route auth persists on reload; no 404/504/CORS errors.
- **NFR-3 Usability**: responsive design, equal-height cards, skeletons, empty states, Sonner toasts + ShadCN Dialog (no native dialogs).
- **NFR-4 Data quality**: realistic Bangladesh medical data; no Lorem Ipsum.
- **NFR-5 Observability**: `/api/health` health check; analytics return real numbers.

## 5. External interfaces
Better Auth JWKS, MongoDB Atlas, Stripe (Checkout + webhook), Gemini (`@google/genai`), ImgBB (avatars), Google OAuth.

## 6. Constraints
TypeScript only; 12 server + 20 client commits; one roadmap step per session; client and server deploy to separate targets.
