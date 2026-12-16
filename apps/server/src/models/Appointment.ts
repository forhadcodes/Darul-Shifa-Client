import { APPOINTMENT_STATUSES, ATTENDANCE_VALUES, MODES, PAYMENT_STATUSES } from '@darul-shifa/shared';
import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const appointmentSchema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    slotId: { type: Schema.Types.ObjectId, ref: 'Slot', required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    fee: { type: Number, required: true, min: 0 },
    mode: { type: String, enum: [...MODES], default: 'In-Person' },
    symptoms: String,
    status: { type: String, enum: [...APPOINTMENT_STATUSES], default: 'Pending' },
    attendance: { type: String, enum: [...ATTENDANCE_VALUES], default: 'Unmarked' },
    prescription: String,
    consultationNotes: String,
    paymentStatus: { type: String, enum: [...PAYMENT_STATUSES], default: 'Pending' },
  },
  { timestamps: true },
);

// Prevent two active bookings on the same slot (Challenge 2).
appointmentSchema.index(
  { slotId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['Pending', 'Confirmed', 'In-Progress'] } },
    name: 'uniq_active_slot',
  },
);
appointmentSchema.index({ patientId: 1, status: 1 });
appointmentSchema.index({ doctorId: 1, date: 1, status: 1 });

export type AppointmentDoc = InferSchemaType<typeof appointmentSchema>;
export const Appointment =
  (mongoose.models.Appointment as Model<AppointmentDoc>) ||
  mongoose.model<AppointmentDoc>('Appointment', appointmentSchema);
