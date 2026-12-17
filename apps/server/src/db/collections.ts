import type { Collection } from 'mongodb';
import { getDb } from '../config/db.js';
import type {
  AppointmentDoc,
  ClinicDoc,
  DepartmentDoc,
  PaymentDoc,
  ReviewDoc,
  SlotDoc,
  SupportTicketDoc,
  UserDoc,
} from '../types/index.js';

// Handles are resolved lazily so nothing touches the DB before connectDB().
export const collections = {
  users: (): Collection<UserDoc> => getDb().collection<UserDoc>('user'),
  departments: (): Collection<DepartmentDoc> => getDb().collection<DepartmentDoc>('departments'),
  clinics: (): Collection<ClinicDoc> => getDb().collection<ClinicDoc>('clinics'),
  slots: (): Collection<SlotDoc> => getDb().collection<SlotDoc>('slots'),
  appointments: (): Collection<AppointmentDoc> => getDb().collection<AppointmentDoc>('appointments'),
  payments: (): Collection<PaymentDoc> => getDb().collection<PaymentDoc>('payments'),
  reviews: (): Collection<ReviewDoc> => getDb().collection<ReviewDoc>('reviews'),
  supportTickets: (): Collection<SupportTicketDoc> => getDb().collection<SupportTicketDoc>('supporttickets'),
  // Better Auth-owned collections (same cluster, same DATABASE_URL).
  accounts: () => getDb().collection('account'),
  sessions: () => getDb().collection('session'),
  verifications: () => getDb().collection('verification'),
};
