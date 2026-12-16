import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const reviewSchema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
  },
  { timestamps: true },
);

reviewSchema.index({ doctorId: 1, rating: -1 });

export type ReviewDoc = InferSchemaType<typeof reviewSchema>;
export const Review = (mongoose.models.Review as Model<ReviewDoc>) || mongoose.model<ReviewDoc>('Review', reviewSchema);
