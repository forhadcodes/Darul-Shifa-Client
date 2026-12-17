import { collections } from '../db/collections.ts';
import type { ClinicDoc } from '../types/index.ts';

export async function listClinics(): Promise<ClinicDoc[]> {
  return collections.clinics().find({ isPartner: true }).sort({ name: 1 }).toArray();
}
