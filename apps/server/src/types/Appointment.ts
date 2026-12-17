import type { ObjectId } from 'mongodb';
import type { AppointmentStatus, Attendance, Mode, PaymentStatus } from '@darul-shifa/shared';
import type { Timestamps } from './common.js';

export interface AppointmentDoc extends Timestamps {
  _id?: ObjectId;
  patientId: ObjectId;
  doctorId: ObjectId;
  slotId: ObjectId;
  date: string;
  timeSlot: string;
  fee: number; // BDT
  mode: Mode;
  symptoms?: string;
  status: AppointmentStatus;
  attendance: Attendance;
  prescription?: string;
  consultationNotes?: string;
  paymentStatus: PaymentStatus;
}
