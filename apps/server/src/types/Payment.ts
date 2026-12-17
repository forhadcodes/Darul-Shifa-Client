import type { ObjectId } from 'mongodb';
import type { PaymentStatus } from '@darul-shifa/shared';
import type { Timestamps } from './common.ts';

export interface PaymentDoc extends Timestamps {
  _id?: ObjectId;
  tranId: string;
  bookingRef: string;
  patientId: ObjectId;
  doctorId: ObjectId;
  amount: number; // BDT
  currency: string; // bdt
  status: PaymentStatus;
  sessionId?: string;
  paymentIntentId?: string;
  paidAt?: Date;
}
