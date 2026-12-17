import { doctorQuery, objectId } from '@darul-shifa/shared';
import { z } from 'zod';

export const doctorQuerySchema = doctorQuery;

export const doctorIdParam = z.object({
  id: objectId,
});

export type DoctorQueryInput = z.infer<typeof doctorQuerySchema>;
export type DoctorIdParam = z.infer<typeof doctorIdParam>;
