import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const departmentSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: String,
    icon: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type DepartmentDoc = InferSchemaType<typeof departmentSchema>;
export const Department =
  (mongoose.models.Department as Model<DepartmentDoc>) || mongoose.model<DepartmentDoc>('Department', departmentSchema);
