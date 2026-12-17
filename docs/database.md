# Database — MongoDB Atlas (native driver)

Single Atlas cluster shared by both deploys. Client (Better Auth MongoDB adapter) and server (native `mongodb` driver) use the same `DATABASE_URL`.

## Access pattern
- `config/db.ts` — `MongoClient` singleton from `DATABASE_URL`.
- `db/collections.ts` — typed `Collection<T>` handles for each collection.
- `db/indexes.ts` — `createIndex` calls at startup; never rely on lazy index creation.
- `repositories/` — all reads/writes via `find`, `findOne`, `aggregate`, `updateOne`, `insertOne`, `deleteOne`, `findOneAndUpdate`.
- Use `ObjectId` for `_id` and references; stringify only at the API boundary.

## Collections
- **Better Auth**: `user`, `session`, `account`, `verification`.
- **Domain**: `departments`, `clinics`, `slots`, `appointments`, `payments`, `reviews`, `supporttickets`.

### `users`
Aligns with Better Auth `user` plus `additionalFields`: `role`, `phone`, `bio`, `isVerified`, `isSuspended`, `avatar`, `wishlist`, and doctor fields `department`, `specialtyTags`, `city`, `consultationFee`, `clinicAffiliation`, `registrationNumber`, `licenseDocUrl`, `rating`.

### `slots`
`doctorId`, `doctorName`, `clinicAffiliation`, `date`, `startTime`, `endTime`, `fee` (BDT), `mode`, `status`, `holdUntil`.

### `appointments`
`patientId`, `doctorId`, `slotId`, `date`, `timeSlot`, `fee`, `mode`, `symptoms`, `status`, `attendance`, `prescription`, `consultationNotes`, `paymentStatus`.

### `payments`
`tranId`, `bookingRef`, `patientId`, `doctorId`, `amount` (BDT), `currency`, `status`, `sessionId`, `paymentIntentId`, `paidAt`.

### `reviews`, `supporttickets`, `departments`, `clinics`
Reviews link patient + doctor + completed appointment; support tickets carry `ticketId`; departments/clinics seeded from the Bangladesh dataset.

## Indexes
- Compound index on doctor search fields: `department`, `city`, `consultationFee`, `rating`, `isVerified`.
- Partial unique index on `slots`: `doctorId` + `date` + `startTime` where `status != "booked"` — blocks duplicate active bookings.
- Supporting indexes on `appointments` (`patientId`, `doctorId`, `slotId`, `status`) and `payments` (`tranId`, `bookingRef`).

## Analytics
Aggregation pipelines (`$match -> $group -> $project`, plus `$lookup` for ratings) power operator/admin analytics: total revenue, monthly volume, average rating, top specialties. Verify endpoints return real numbers after seeding.
