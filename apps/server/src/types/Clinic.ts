import type { ObjectId } from 'mongodb';
import type { Timestamps } from './common.js';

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
