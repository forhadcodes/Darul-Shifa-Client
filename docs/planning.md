# Planning — Build Roadmap

30 steps -> 32 commits (12 server + 20 client; minimum 12/20). Execute ONE step per session; report only: files created/modified · how to test · `git add ... && git commit -m "..."` · ask "reply done".

## Part 1 — Server (`apps/server`), steps 1–12
1. Monorepo + server base (workspaces, shared package, Express+TS, Zod env, MongoClient, Helmet, CORS, Morgan, error handler, `/api/health`, `.env.example`). [S1]
2. MongoDB collections & indexes (plain TS interfaces, typed collections, compound + partial unique indexes, repositories; no Mongoose). [S2]
3. JWKS auth & role middleware (Challenge 3). [S3]
4. Bangladesh seed script (admin, operator, patient, 6 departments, 5 clinics, 12 doctors, slots, reviews). [S4]
5. Doctor search & pagination (Challenge 4). [S5]
6. Operator slots & overlap guard + holdCleaner. [S6]
7. Atomic booking (Challenge 2). [S7]
8. Operator queue actions (status/attendance/prescription). [S8]
9. Stripe payments (Checkout Session, signed webhook, verify, receipt). [S9]
10. Aggregation analytics (Challenge 1). [S10]
11. Admin + profile + wishlist + reviews + support. [S11]
12. AI triage + server README. [S12]

## Part 2 — Client (`apps/client`), steps 13–30
13. Next.js base + theme + Sonner + `lib/api.ts`. [C1]
14. Better Auth setup. [C2]
15. Login/Register + reload-safe guards. [C3]
16. Navbar. [C4]
17. Footer. [C5]
18. Home top. [C6]
19. Home bottom. [C7]
20. Doctors catalog. [C8]
21. Doctor profile + booking modal. [C9]
22. Clinics & How It Works. [C10]
23. About, Contact, 404. [C11]
24. Payment callbacks (Stripe session verification). [C12]
25. AI Assistant. [C13]
26. Profile. [C14]
27. Patient dashboard. [C15]
28. Operator dashboard. [C16]
29. Operator analytics + Admin dashboard. [C17, C18]
30. PDF + polish + client README. [C19, C20]

## Documentation scaffold
`docs/api.md`, `docs/architecture.md`, `docs/database.md`, `docs/design.md`, `docs/planning.md`, `docs/product.md`, and `docs/requirements/{acceptance-criteria,requirement-traceability,srs,usecase}.md`.
