# Use Cases

## UC-01 — Patient finds and books a doctor
**Actor**: Patient (`user`). **Precondition**: authenticated.
1. Patient searches `/doctors` with query, department, fee range, location, and sort.
2. Opens a doctor profile, reviews credentials/BMDC, reviews, and available slots.
3. Selects a slot and submits symptoms + mode (In-Person/Online).
4. System holds the slot for 10 minutes and creates a Pending appointment (409 if held/booked).
5. Patient initializes Stripe Checkout; redirected to Stripe.
6. On `checkout.session.completed`, payment is Paid, appointment Confirmed, slot booked.
7. Patient is redirected to `/payment/success?session_id=...`, verifies payment, downloads PDF receipt.

## UC-02 — Operator manages schedule and queue
**Actor**: Doctor/Clinic (`operator`, `isVerified`). **Precondition**: authenticated.
1. Operator creates/edits/deletes slots (409 on overlap).
2. Views patient queue from `GET /api/appointments/my`.
3. Confirms patients, moves them In-Progress, marks attendance, then Completes.
4. Adds prescription + consultation notes.
5. Reviews personal analytics (revenue, monthly volume, average rating).

## UC-03 — Admin verifies a doctor
**Actor**: Admin. **Precondition**: authenticated.
1. Admin lists pending doctors with `licenseDocUrl` and `registrationNumber`.
2. Approves or rejects via `PATCH /api/admin/doctors/:id/verify`.
3. Can suspend a user or change roles, manage departments, and review all bookings/transactions.
4. Views global analytics (revenue, users, active appointments, top specialties).

## UC-04 — AI symptom triage
**Actor**: Guest or Patient. **Precondition**: none (rate limited).
1. User describes symptoms in `/ai-assistant`.
2. System calls `POST /api/ai/triage` (Gemini) -> reply, department, urgency, disclaimer, 3 doctors.
3. UI shows typing indicator, symptom chips, badges, doctor cards, and the disclaimer.

## UC-05 — Support ticket
**Actor**: Guest or Patient.
1. User submits name, email, subject, message via `/contact` -> `POST /api/support`.
2. System returns a `ticketId`; UI shows a Sonner toast.

## UC-06 — Reload-safe private route
**Actor**: Any authenticated role.
1. User reloads `/dashboard/{patient,operator,admin}` or `/profile`.
2. Session hydrates from `get-session`; role guard passes with no flicker and no 404/CORS errors.
