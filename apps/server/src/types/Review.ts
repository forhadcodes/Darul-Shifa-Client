import type { ObjectId } from 'mongodb';
import type { Timestamps } from './common.ts';

export interface ReviewDoc extends Timestamps {
  _id?: ObjectId;
  patientId: ObjectId;
  doctorId: ObjectId;
  appointmentId: ObjectId;
  rating: number; // 1-5
  comment?: string;
}
