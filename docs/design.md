# Design — Darul Shifa Doctor Portal

## Brand
- Name: Darul Shifa Doctor Portal. Logo: maroon/red shield + stethoscope + medical cross + leaf (`images/Logo.jpg`).
- Voice: compassionate, clinical, Bangladesh-focused.
- Palette: primary `#8B1A1A` deep maroon · accent `#E86A5C` coral · surface `#FFF8F6` warm white · text `#2A1A1A` dark charcoal. Not green/teal.

## UI system
- Tailwind CSS v4 + ShadCN UI components; Lucide-React icons; Framer Motion for hero/transitions; Sonner for toasts.
- Light/dark theme persisted in `localStorage` with no flash on reload.
- Equal-height cards, loading skeletons, empty states, responsive layout on all breakpoints.

## UX rules
- Zero `alert()` / `confirm()` / `prompt()` — use Sonner toasts + ShadCN Dialog.
- Zero Lorem Ipsum — realistic Bangladesh medical data (BMDC registration numbers, BDT fees, Dhaka clinics).
- Private routes (`/dashboard/*`, `/profile`) persist auth on reload with zero flicker.
- Every destructive or conflicting action (e.g. 409 slot collision) surfaces a clear toast and refreshes state.
- Disclaimer banner on AI triage; medical advice is never presented as diagnosis.

## Key screens
- Home: animated hero + quick search, featured specialists, departments, How It Works, trust metrics, testimonials.
- `/doctors`: filters (search/department/fee/location/sort/reset), verified badges, wishlist heart, server pagination.
- `/doctors/[id]`: credentials, BMDC, reviews, slots by date, booking modal.
- `/payment/success|fail|cancel`: Stripe session verification, receipt, PDF invoice, retry.
- `/dashboard/{patient,operator,admin}` and `/ai-assistant`, `/profile`, `/clinics`, `/how-it-works`, `/about`, `/contact`.
