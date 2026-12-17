import { mode, objectId } from '@darul-shifa/shared';
import { z } from 'zod';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm (24-hour)');
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const fee = z.number().positive();

export const createSlotSchema = z
  .object({ date, startTime: time, endTime: time, fee, mode })
  .refine((v) => v.startTime < v.endTime, { message: 'endTime must be after startTime', path: ['endTime'] });

export const updateSlotSchema = z
  .object({
    date: date.optional(),
    startTime: time.optional(),
    endTime: time.optional(),
    fee: fee.optional(),
    mode: mode.optional(),
  })
  .refine(
    (v) => Object.keys(v).length > 0,
    { message: 'At least one field is required' },
  )
  .refine(
    (v) => !v.startTime || !v.endTime || v.startTime < v.endTime,
    { message: 'endTime must be after startTime', path: ['endTime'] },
  );

export const slotIdParam = z.object({ id: objectId });
export const doctorIdParam = z.object({ id: objectId });
