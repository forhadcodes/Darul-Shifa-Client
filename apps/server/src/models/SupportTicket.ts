import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const supportTicketSchema = new Schema(
  {
    ticketId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['Open', 'In-Progress', 'Resolved'], default: 'Open' },
  },
  { timestamps: true },
);

export type SupportTicketDoc = InferSchemaType<typeof supportTicketSchema>;
export const SupportTicket =
  (mongoose.models.SupportTicket as Model<SupportTicketDoc>) ||
  mongoose.model<SupportTicketDoc>('SupportTicket', supportTicketSchema);
