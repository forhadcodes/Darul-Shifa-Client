# Product — Darul Shifa Doctor Portal

## Vision
A Bangladesh-focused doctor portal that lets patients find verified specialists, book and pay for consultations, and consult doctors in-person or online — with clear clinical standards and transparent credentials.

## Roles
- **Patient (`user`)**: search doctors, bookmark favorites, book/pay, manage appointments, receive prescriptions, review completed visits.
- **Doctor/Clinic (`operator`)**: manage slots, see the patient queue, mark attendance/status, issue prescriptions, view personal analytics.
- **Admin (`admin`)**: verify doctor licenses, suspend users/change roles, manage departments, review bookings and transactions, view global analytics.

## Core features
- Verified doctor catalog with BMDC registration numbers, BDT consultation fees, Dhaka clinics, and ratings.
- Search/filter/sort/pagination over doctors; featured specialists on the homepage.
- Doctor profiles with credentials, reviews, and available slots grouped by date.
- Atomic appointment booking with 10-minute slot holds and double-booking prevention.
- Stripe Checkout payments in BDT, signed webhooks, PDF receipts showing BMDC registration.
- Patient, operator, and admin dashboards with role-based access.
- AI symptom triage suggesting a department, urgency, and matching doctors (with disclaimer).
- Support tickets, contact page, clinics/how-it-works/about content.

## Quality guardrails
- Realistic Bangladesh data only; no placeholder text.
- No native browser dialogs; Sonner toasts + ShadCN Dialog.
- Auth persists across reload on private routes; no 404/504/CORS errors.
- Responsive, equal-height cards with skeletons and empty states.
