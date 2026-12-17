import type { ObjectId } from 'mongodb';
import type { Mode, SlotStatus } from '@darul-shifa/shared';
import type { Timestamps } from './common.js';

export interface SlotDoc extends Timestamps {
  _id?: ObjectId;
  doctorId: ObjectId;
  doctorName: string;
  clinicAffiliation?: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  fee: number; // BDT
  mode: Mode;
  status: SlotStatus;
  holdUntil?: Date;
}
