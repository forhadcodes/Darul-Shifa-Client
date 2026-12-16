import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const clinicSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    address: String,
    city: { type: String, default: 'Dhaka' },
    phone: String,
    imageUrl: String,
    diagnosticServices: [String],
    isPartner: { type: Boolean, default: true },
  },
  { timestamps: true },
);

clinicSchema.index({ city: 1 });

export type ClinicDoc = InferSchemaType<typeof clinicSchema>;
export const Clinic = (mongoose.models.Clinic as Model<ClinicDoc>) || mongoose.model<ClinicDoc>('Clinic', clinicSchema);
