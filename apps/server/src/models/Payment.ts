import { PAYMENT_STATUSES } from '@darul-shifa/shared';
import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const paymentSchema = new Schema(
  {
    tranId: { type: String, required: true, unique: true },
    bookingRef: { type: String, required: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    gateway: { type: String, default: 'SSLCommerz' },
    status: { type: String, enum: [...PAYMENT_STATUSES], default: 'Pending' },
    paidAt: Date,
  },
  { timestamps: true },
);

paymentSchema.index({ bookingRef: 1 });
paymentSchema.index({ patientId: 1 });

export type PaymentDoc = InferSchemaType<typeof paymentSchema>;
export const Payment = (mongoose.models.Payment as Model<PaymentDoc>) || mongoose.model<PaymentDoc>('Payment', paymentSchema);
