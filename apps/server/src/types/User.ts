import type { ObjectId } from 'mongodb';
import type { Role } from '@darul-shifa/shared';
import type { Timestamps } from './common.ts';

// Aligns with the Better Auth `user` collection + additionalFields.
export interface UserDoc extends Timestamps {
  _id?: ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: Role;
  phone?: string;
  bio?: string;
  avatar?: string;
  isVerified: boolean;
  isSuspended: boolean;
  wishlist: ObjectId[];
  // Doctor fields
  department?: string;
  specialtyTags: string[];
  city?: string;
  consultationFee: number;
  clinicAffiliation?: string;
  registrationNumber?: string;
  licenseDocUrl?: string;
  rating: number;
}
