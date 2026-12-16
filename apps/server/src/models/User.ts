import { ROLES } from '@darul-shifa/shared';
import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

// Collection aligns with Better Auth `user` + additionalFields.
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    emailVerified: { type: Boolean, default: false },
    image: { type: String, default: null },

    role: { type: String, enum: [...ROLES], default: 'user' },
    phone: String,
    bio: String,
    avatar: String,
    isVerified: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false },
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'User' }],

    department: String,
    specialtyTags: [String],
    city: String,
    consultationFee: { type: Number, default: 0 },
    clinicAffiliation: String,
    registrationNumber: String,
    licenseDocUrl: String,
    rating: { type: Number, default: 5, min: 0, max: 5 },
  },
  { timestamps: true, collection: 'user' },
);

// Doctor search compound index.
userSchema.index({ department: 1, city: 1, consultationFee: 1, specialtyTags: 1, isVerified: 1 });

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User = (mongoose.models.User as Model<UserDoc>) || mongoose.model<UserDoc>('User', userSchema);
