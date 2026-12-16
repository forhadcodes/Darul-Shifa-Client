import type { AppointmentStatus, Attendance, Mode, PaymentStatus, Role, SlotStatus, SortOption } from '../enums.js';

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}

export interface ApiErrorShape {
  success: false;
  message: string;
}

export interface AuthUser {
  id: string;
  role: Role;
  status?: string;
}

export interface DoctorSearchQuery {
  q?: string;
  department?: string;
  minFee?: number;
  maxFee?: number;
  location?: string;
  sort?: SortOption;
  page?: number;
  limit?: number;
}

export interface SlotFields {
  doctorId: string;
  doctorName: string;
  clinicAffiliation: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: Mode;
  status: SlotStatus;
  holdUntil?: Date;
}

export interface AppointmentFields {
  patientId: string;
  doctorId: string;
  slotId: string;
  date: string;
  timeSlot: string;
  fee: number;
  mode: Mode;
  symptoms: string;
  status: AppointmentStatus;
  attendance: Attendance;
  paymentStatus: PaymentStatus;
  prescription?: string;
  consultationNotes?: string;
}
