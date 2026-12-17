import { ObjectId } from 'mongodb';
import { asyncHandler } from './auth.ts';
import { ApiError } from './error.ts';
import { findUserById } from '../repositories/user.repo.ts';
import type { UserDoc } from '../types/index.ts';

declare global {
  namespace Express {
    interface Request {
      doctor?: UserDoc;
    }
  }
}

/** Requires an authenticated, verified, non-suspended operator. */
export const requireVerifiedOperator = asyncHandler(async (req, _res, next) => {
  if (!req.user) throw new ApiError(401, 'Unauthorized');

  let id: ObjectId;
  try {
    id = new ObjectId(req.user.id);
  } catch {
    throw new ApiError(401, 'Invalid token subject');
  }

  const doctor = await findUserById(id);
  if (!doctor || doctor.role !== 'operator' || !doctor.isVerified || doctor.isSuspended) {
    throw new ApiError(403, 'Verified operator account required');
  }

  req.doctor = doctor;
  next();
});
