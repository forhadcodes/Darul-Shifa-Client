import type { ObjectId } from 'mongodb';
import type { Timestamps } from './common.ts';

export interface ClinicDoc extends Timestamps {
  _id?: ObjectId;
  name: string;
  address?: string;
  city: string;
  phone?: string;
  imageUrl?: string;
  diagnosticServices: string[];
  isPartner: boolean;
}
