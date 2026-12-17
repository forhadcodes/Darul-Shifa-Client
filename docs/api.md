# API Contract — Darul Shifa Doctor Portal

Base URLs: client `http://localhost:3000` / server `http://localhost:5000` locally.
`[BAuth]` endpoints are handled by the Next.js Better Auth handler; all others by the Express server.

Conventions: `200/201` ok · `400` Zod validation · `401` no/invalid JWT · `403` wrong role or suspended · `404` not found · `409` slot collision/overlap · `429` AI rate limit.

## Auth ([BAuth] client)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| POST | `/api/auth/sign-up/email` | public | `{name,email,password(6+,1U,1L),role,image}` |
| POST | `/api/auth/sign-in/email` | public | blocked when `isSuspended` |
| POST | `/api/auth/sign-in/social` | public | `{provider:"google"}` |
| POST | `/api/auth/sign-out` | auth | |
| GET | `/api/auth/get-session` | auth | `{user,session}` |
| GET | `/api/auth/jwks` | public | server verifies tokens against this |

## Public server
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/health` | `{status:"ok",db}` |
| GET | `/api/auth-check` | auth test stub (Challenge 3) |
| GET | `/api/doctors` | `?q&department&minFee&maxFee&location&sort=fee_asc\|fee_desc\|rating&page&limit` -> `{data,total,page,pages}` (Challenge 4) |
| GET | `/api/doctors/featured` | top-rated verified doctors |
| GET | `/api/doctors/:id` | profile + reviews + upcoming slots |
| GET | `/api/departments` | 6 departments |
| GET | `/api/clinics` | partner clinics/diagnostics |
| GET | `/api/slots/doctor/:id` | available slots grouped by date |
| POST | `/api/support` | `{name,email,subject,message}` -> `{ticketId}` |
| POST | `/api/ai/triage` | `{message}` -> `{reply,department,urgency,disclaimer,doctors[3]}`; 429 on rate limit |

## Patient (`user`)
| Method | Endpoint | Notes |
|---|---|---|
| PATCH | `/api/users/profile` | `{name,phone,bio,avatar,...operatorFields}` |
| PATCH | `/api/wishlist/:doctorId` | toggle -> `{wishlist}` |
| POST | `/api/appointments` | `{slotId,symptoms,mode}` -> Pending; 409 on held/booked/Confirmed (Challenge 2) |
| GET | `/api/appointments/my` | user bookings |
| PATCH | `/api/appointments/:id/cancel` | Pending only; frees slot -> Cancelled |
| POST | `/api/payments/init` | `{appointmentId}` -> `{checkoutUrl,sessionId}`; Payment Pending, Stripe Checkout Session |
| GET | `/api/payments/my` | payment history |
| GET | `/api/payments/:tranId/receipt` | invoice incl. doctor BMDC reg no. |
| GET | `/api/payments/verify` | `?session_id` -> verified payment + receipt after redirect |
| POST | `/api/reviews` | `{doctorId,rating,comment}`; completed visits only |

## Operator (`operator`, `isVerified` required for slots)
| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/slots` | `{date,startTime,endTime,fee,mode}`; doctorId/name/clinic from token; 409 overlap |
| PATCH | `/api/slots/:id` | edit unbooked owned slot |
| DELETE | `/api/slots/:id` | delete unbooked owned slot |
| GET | `/api/appointments/my` | patient queue (populated) |
| PATCH | `/api/appointments/:id/status` | `Confirmed\|In-Progress\|Completed` |
| PATCH | `/api/appointments/:id/attendance` | `Present\|No-Show` |
| PATCH | `/api/appointments/:id/prescription` | `{prescription,consultationNotes}` |
| GET | `/api/analytics/operator` | `{totalRevenue,monthlyVolume,avgRating}` (Challenge 1) |

## Admin
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/admin/doctors` | pending/all + licenseDocUrl, registrationNumber |
| PATCH | `/api/admin/doctors/:id/verify` | `{isVerified}` approve/reject |
| PATCH | `/api/admin/users/:id/status` | `{isSuspended\|role}` |
| GET | `/api/admin/bookings` | all bookings |
| GET | `/api/admin/transactions` | all payment records |
| POST/PATCH/DELETE | `/api/admin/departments[/:id]` | department CRUD |
| GET | `/api/analytics/admin` | `{totalRevenue,totalUsers,activeAppointments,topSpecialties}` |

## Stripe callbacks (public; verify `Stripe-Signature` with `STRIPE_WEBHOOK_SECRET`)
| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/payments/webhook` | `checkout.session.completed` -> Payment Paid, Appointment Confirmed, Slot booked; `payment_intent.payment_failed` -> Failed; `checkout.session.expired` -> Cancelled |

Checkout `success_url` -> `CLIENT_URL/payment/success?session_id={CHECKOUT_SESSION_ID}`, `cancel_url` -> `CLIENT_URL/payment/cancel`. The success page calls `/api/payments/verify`. All amounts stored in BDT; `unit_amount` = BDT × 100 minor units, `currency: "bdt"`.

## Background
`services/holdCleaner.ts` — interval releases expired held slots back to available (Render).
