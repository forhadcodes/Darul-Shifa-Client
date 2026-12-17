import { ObjectId } from 'mongodb';
import { asyncHandler } from '../middleware/auth.ts';
import { ApiError } from '../middleware/error.ts';
import { listClinics } from '../repositories/clinic.repo.ts';
import { listDepartments } from '../repositories/department.repo.ts';
import {
  featuredDoctors,
  findDoctorById,
  getDoctorReviews,
  getDoctorUpcomingSlots,
  listDoctors,
} from '../repositories/doctor.repo.ts';
import { doctorIdParam, doctorQuerySchema } from '../validators/doctor.validator.ts';

export const listDoctorsHandler = asyncHandler(async (req, res) => {
  const query = doctorQuerySchema.parse(req.query);
  res.json(await listDoctors(query));
});

export const featuredDoctorsHandler = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await featuredDoctors() });
});

export const getDoctorByIdHandler = asyncHandler(async (req, res) => {
  const { id } = doctorIdParam.parse(req.params);
  const doctor = await findDoctorById(new ObjectId(id));
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  const [reviews, upcomingSlots] = await Promise.all([
    getDoctorReviews(new ObjectId(id)),
    getDoctorUpcomingSlots(new ObjectId(id)),
  ]);

  res.json({ success: true, data: { ...doctor, reviews, upcomingSlots } });
});

export const getDepartmentsHandler = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await listDepartments() });
});

export const getClinicsHandler = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await listClinics() });
});
