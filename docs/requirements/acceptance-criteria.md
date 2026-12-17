# Acceptance Criteria

## AC-1 — Analytics aggregation (Challenge 1)
- Given seeded data, `GET /api/analytics/operator` returns `totalRevenue`, `monthlyVolume`, `avgRating` from MongoDB aggregation (`$match -> $group -> $project`, `$lookup` for ratings).
- `GET /api/analytics/admin` returns `totalRevenue`, `totalUsers`, `activeAppointments`, `topSpecialties` with real numbers.
- Only the correct role can access each endpoint (401 without token, 403 wrong role).

## AC-2 — Slot collision & double-booking (Challenge 2)
- `POST /api/appointments` on an `available` slot creates a Pending appointment and sets a 10-minute `holdUntil`.
- A second booking on a `held` or `booked` slot returns `409`.
- A doctor/date/slot with a Confirmed booking cannot be double-booked.
- `PATCH /api/appointments/:id/cancel` on Pending frees the slot back to `available`.

## AC-3 — Role-based token middleware (Challenge 3)
- `GET /api/auth-check` returns 401 without/invalid Bearer, 403 for wrong role, 200 for valid role.
- Tokens verified with `jose` against `CLIENT_URL/api/auth/jwks`.
- Suspended users are blocked (403) even with a valid token.

## AC-4 — Doctor search & pagination (Challenge 4)
- `GET /api/doctors` supports `q`, `department`, `minFee`, `maxFee`, `location`, `sort`, `page`, `limit`.
- Response shape is `{data,total,page,pages}`; skip/limit implemented server-side.
- Filters combine correctly and reset works in the UI.

## AC-5 — Payments (Stripe)
- `POST /api/payments/init` creates a Payment(Pending), stores `bookingRef = appointmentId`, returns `{checkoutUrl,sessionId}`.
- `unit_amount` = BDT × 100, `currency: "bdt"`.
- `checkout.session.completed` with valid `Stripe-Signature` -> Payment Paid, Appointment Confirmed, Slot booked.
- `payment_intent.payment_failed` -> Payment Failed; `checkout.session.expired` -> Payment Cancelled and slot freed.
- `/api/payments/:tranId/receipt` includes the doctor's BMDC registration number.

## AC-6 — Auth persistence & UX
- Reloading `/dashboard/admin`, `/dashboard/operator`, `/dashboard/patient`, `/profile` keeps the session with no flicker.
- Zero `alert`/`confirm`/`prompt`; zero Lorem Ipsum; zero 404/504/CORS errors.
