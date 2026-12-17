import { type Filter, type ObjectId } from 'mongodb';
import { collections } from '../db/collections.ts';
import type { AppointmentDoc, SlotDoc } from '../types/index.ts';

export type SlotInterval = {
  doctorId: ObjectId;
  date: string;
  startTime: string;
  endTime: string;
  excludeId?: ObjectId;
};

/** Arrays of slots cannot overlap in time for the same doctor/date. */
export async function hasOverlap({ doctorId, date, startTime, endTime, excludeId }: SlotInterval): Promise<boolean> {
  const filter: Filter<SlotDoc> = {
    doctorId,
    date,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };
  if (excludeId) filter._id = { $ne: excludeId };
  return (await collections.slots().countDocuments(filter)) > 0;
}

export async function hasActiveAppointment(slotId: ObjectId): Promise<boolean> {
  const count = await collections.appointments().countDocuments({
    slotId,
    status: { $in: ['Pending', 'Confirmed', 'In-Progress'] },
  } as Filter<AppointmentDoc>);
  return count > 0;
}

export async function findSlotById(id: ObjectId): Promise<SlotDoc | null> {
  return collections.slots().findOne({ _id: id });
}

export async function insertSlot(slot: SlotDoc): Promise<SlotDoc> {
  await collections.slots().insertOne(slot);
  return slot;
}

export async function updateSlot(id: ObjectId, changes: Partial<SlotDoc>): Promise<SlotDoc | null> {
  const result = await collections.slots().findOneAndUpdate(
    { _id: id },
    { $set: { ...changes, updatedAt: new Date() } },
    { returnDocument: 'after' },
  );
  return result;
}

export async function deleteSlot(id: ObjectId): Promise<boolean> {
  const result = await collections.slots().deleteOne({ _id: id });
  return result.deletedCount === 1;
}

export async function listAvailableSlotsByDoctor(doctorId: ObjectId): Promise<SlotDoc[]> {
  const today = new Date().toISOString().slice(0, 10);
  return collections
    .slots()
    .find({ doctorId, status: 'available', date: { $gte: today } })
    .sort({ date: 1, startTime: 1 })
    .toArray();
}
