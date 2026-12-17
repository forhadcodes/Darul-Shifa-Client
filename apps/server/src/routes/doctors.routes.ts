import { Router } from 'express';
import {
  featuredDoctorsHandler,
  getClinicsHandler,
  getDepartmentsHandler,
  getDoctorByIdHandler,
  listDoctorsHandler,
} from '../controllers/doctors.controller.ts';

export const doctorsRouter = Router();

// Static routes first so "featured" is not captured as an :id.
doctorsRouter.get('/api/doctors/featured', featuredDoctorsHandler);
doctorsRouter.get('/api/doctors', listDoctorsHandler);
doctorsRouter.get('/api/doctors/:id', getDoctorByIdHandler);
doctorsRouter.get('/api/departments', getDepartmentsHandler);
doctorsRouter.get('/api/clinics', getClinicsHandler);
