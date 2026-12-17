import type { ObjectId } from 'mongodb';
import { collections } from '../db/collections.ts';
import type { UserDoc } from '../types/index.ts';

export async function findUserById(id: ObjectId): Promise<UserDoc | null> {
  return collections.users().findOne({ _id: id });
}
