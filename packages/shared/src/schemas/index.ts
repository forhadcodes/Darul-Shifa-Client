import { z } from 'zod';
import { APPOINTMENT_STATUSES, ATTENDANCE_VALUES, MODES, PAYMENT_STATUSES, ROLES, SLOT_STATUSES, SORT_OPTIONS } from '../enums.js';

export const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

export const email = z.string().trim().toLowerCase().email();
export const password = z.string().min(6).regex(/[A-Z]/, 'Needs an uppercase letter').regex(/[a-z]/, 'Needs a lowercase letter');
export const name = z.string().trim().min(2).max(80);
export const phone = z.string().trim().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone');
export const fee = z.number().nonnegative();

export const pagination = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
});

export const doctorQuery = pagination.extend({
  q: z.string().trim().optional(),
  department: z.string().optional(),
  minFee: z.coerce.number().nonnegative().optional(),
  maxFee: z.coerce.number().nonnegative().optional(),
  location: z.string().optional(),
  sort: z.enum(SORT_OPTIONS).optional(),
});

export const role = z.enum(ROLES);
export const appointmentStatus = z.enum(APPOINTMENT_STATUSES);
export const paymentStatus = z.enum(PAYMENT_STATUSES);
export const slotStatus = z.enum(SLOT_STATUSES);
export const attendance = z.enum(ATTENDANCE_VALUES);
export const mode = z.enum(MODES);
