import type { ObjectId } from 'mongodb';
import type { Timestamps } from './common.js';

export interface DepartmentDoc extends Timestamps {
  _id?: ObjectId;
  name: string;
  description?: string;
  icon?: string;
  isActive: boolean;
}
