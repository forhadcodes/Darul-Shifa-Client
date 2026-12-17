# Requirement Traceability Matrix

| ID | Requirement | Endpoint(s) | Roadmap step | Acceptance criteria |
|---|---|---|---|---|
| FR-01 | Doctor search/filter/sort/paginate | `GET /api/doctors` | S5, C8 | AC-4 |
| FR-02 | Featured doctors | `GET /api/doctors/featured` | S5, C6 | Homepage shows top-rated verified doctors |
| FR-03 | Doctor profile + reviews + slots | `GET /api/doctors/:id`, `GET /api/slots/doctor/:id` | S5, S6, C9 | Profile shows BMDC, reviews, grouped slots |
| FR-04 | Atomic booking + hold | `POST /api/appointments` | S7, C9, C21 | AC-2 |
| FR-05 | Cancel appointment | `PATCH /api/appointments/:id/cancel` | S7, C15 | AC-2 |
| FR-06 | Slot CRUD + overlap guard | `POST/PATCH/DELETE /api/slots` | S6, C16 | 409 on overlap; token-injected doctor fields |
| FR-07 | Operator queue actions | `PATCH /api/appointments/:id/{status,attendance,prescription}` | S8, C16 | Correct enum values accepted |
| FR-08 | Stripe payments + webhook | `/api/payments/{init,webhook,verify,my,:tranId/receipt}` | S9, C12, C24 | AC-5 |
| FR-09 | Role middleware | `GET /api/auth-check` + all protected routes | S3, C3, C15–C18 | AC-3 |
| FR-10 | Operator analytics | `GET /api/analytics/operator` | S10, C17 | AC-1 |
| FR-11 | Admin analytics | `GET /api/analytics/admin` | S10, C18 | AC-1 |
| FR-12 | Doctor verification / user control | `/api/admin/doctors/:id/verify`, `/api/admin/users/:id/status` | S11, C18 | Admin-only; isVerified/isSuspended enforced |
| FR-13 | Department CRUD | `/api/admin/departments[/:id]` | S11, C18 | Admin-only |
| FR-14 | Profile + wishlist + reviews + support | `/api/users/profile`, `/api/wishlist/:doctorId`, `/api/reviews`, `/api/support` | S11, C14, C15, C23 | Role/visit constraints enforced |
| FR-15 | AI triage | `POST /api/ai/triage` | S12, C13, C25 | 429 rate limit; disclaimer present |
| NFR-01 | Auth persistence on reload | middleware.ts + session hydration | C3, C15 | AC-6 |
| NFR-02 | No native dialogs / placeholder text | global | C30 | AC-6 |
| NFR-03 | Native MongoDB driver only | `config/db.ts`, `db/`, `repositories/` | S1, S2 | No Mongoose/ODM imports |
