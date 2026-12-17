import { collections } from '../db/collections.ts';
import type { DepartmentDoc } from '../types/index.ts';

export async function listDepartments(): Promise<DepartmentDoc[]> {
  return collections.departments().find({ isActive: true }).sort({ name: 1 }).toArray();
}
