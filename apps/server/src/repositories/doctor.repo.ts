import type { Paginated } from '@darul-shifa/shared';
import { type Filter, ObjectId } from 'mongodb';
import { collections } from '../db/collections.ts';
import type { AppointmentDoc, ReviewDoc, SlotDoc, UserDoc } from '../types/index.ts';

export type DoctorQuery = {
  q?: string;
  department?: string;
  minFee?: number;
  maxFee?: number;
  location?: string;
  sort?: 'fee_asc' | 'fee_desc' | 'rating';
  page: number;
  limit: number;
};

export type DoctorListItem = Pick<
  UserDoc,
  | '_id'
  | 'name'
  | 'bio'
  | 'image'
  | 'avatar'
  | 'department'
  | 'specialtyTags'
  | 'city'
  | 'consultationFee'
  | 'clinicAffiliation'
  | 'registrationNumber'
  | 'rating'
  | 'isVerified'
>;

const PUBLIC_DOCTOR_FIELDS: Record<keyof DoctorListItem, 1> = {
  _id: 1,
  name: 1,
  bio: 1,
  image: 1,
  avatar: 1,
  department: 1,
  specialtyTags: 1,
  city: 1,
  consultationFee: 1,
  clinicAffiliation: 1,
  registrationNumber: 1,
  rating: 1,
  isVerified: 1,
};

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const verifiedDoctorFilter = (): Filter<UserDoc> => ({
  role: 'operator',
  isVerified: true,
  isSuspended: false,
});

function buildFilter(query: DoctorQuery): Filter<UserDoc> {
  const filter: Filter<UserDoc> = verifiedDoctorFilter();

  if (query.q) {
    const pattern = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ name: pattern }, { specialtyTags: pattern }, { department: pattern }];
  }
  if (query.department) {
    filter.department = new RegExp(`^${escapeRegex(query.department)}$`, 'i');
  }
  if (query.location) {
    const pattern = new RegExp(escapeRegex(query.location), 'i');
    filter.$and = [{ $or: [{ city: pattern }, { clinicAffiliation: pattern }] }];
  }
  if (query.minFee !== undefined || query.maxFee !== undefined) {
    const fee: Record<string, number> = {};
    if (query.minFee !== undefined) fee.$gte = query.minFee;
    if (query.maxFee !== undefined) fee.$lte = query.maxFee;
    filter.consultationFee = fee;
  }

  return filter;
}

function buildSort(query: DoctorQuery): Record<string, 1 | -1> {
  if (query.sort === 'fee_asc') return { consultationFee: 1, rating: -1 };
  if (query.sort === 'fee_desc') return { consultationFee: -1, rating: -1 };
  return { rating: -1, consultationFee: 1 };
}

export async function listDoctors(query: DoctorQuery): Promise<Paginated<DoctorListItem>> {
  const filter = buildFilter(query);
  const skip = (query.page - 1) * query.limit;

  const [data, total] = await Promise.all([
    collections
      .users()
      .find(filter, { projection: PUBLIC_DOCTOR_FIELDS })
      .sort(buildSort(query))
      .skip(skip)
      .limit(query.limit)
      .toArray() as Promise<DoctorListItem[]>,
    collections.users().countDocuments(filter),
  ]);

  return { data, total, page: query.page, pages: Math.ceil(total / query.limit) };
}

export async function featuredDoctors(limit = 6): Promise<DoctorListItem[]> {
  return collections
    .users()
    .find(verifiedDoctorFilter(), { projection: PUBLIC_DOCTOR_FIELDS })
    .sort({ rating: -1, consultationFee: 1 })
    .limit(limit)
    .toArray() as Promise<DoctorListItem[]>;
}

export async function findDoctorById(id: ObjectId): Promise<DoctorListItem | null> {
  return collections
    .users()
    .findOne({ _id: id, ...verifiedDoctorFilter() }, { projection: PUBLIC_DOCTOR_FIELDS }) as Promise<DoctorListItem | null>;
}

export async function getDoctorReviews(doctorId: ObjectId): Promise<ReviewDoc[]> {
  return collections.reviews().find({ doctorId }).sort({ createdAt: -1 }).limit(20).toArray();
}

export async function getDoctorUpcomingSlots(doctorId: ObjectId): Promise<SlotDoc[]> {
  const today = new Date().toISOString().slice(0, 10);
  return collections
    .slots()
    .find({ doctorId, status: 'available', date: { $gte: today } })
    .sort({ date: 1, startTime: 1 })
    .limit(60)
    .toArray();
}

export async function getDoctorAppointmentsCount(doctorId: ObjectId): Promise<number> {
  return collections.appointments().countDocuments({ doctorId, status: 'Completed' } as Filter<AppointmentDoc>);
}
