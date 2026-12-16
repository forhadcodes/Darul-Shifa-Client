import { MODES, SLOT_STATUSES } from '@darul-shifa/shared';
import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const slotSchema = new Schema(
  {
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctorName: { type: String, required: true },
    clinicAffiliation: String,
    date: { type: String, required: true, match: [/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'] },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    fee: { type: Number, required: true, min: 0 },
    mode: { type: String, enum: [...MODES], default: 'In-Person' },
    status: { type: String, enum: [...SLOT_STATUSES], default: 'available' },
    holdUntil: Date,
  },
  { timestamps: true },
);

// Overlap detection and public "available slots for a doctor on a date" queries.
slotSchema.index({ doctorId: 1, date: 1, startTime: 1 });
slotSchema.index({ doctorId: 1, status: 1, date: 1 });

export type SlotDoc = InferSchemaType<typeof slotSchema>;
export const Slot = (mongoose.models.Slot as Model<SlotDoc>) || mongoose.model<SlotDoc>('Slot', slotSchema);
