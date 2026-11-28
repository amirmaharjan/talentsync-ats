import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'JOBSEEKER' | 'RECRUITER' | 'HIRING_MANAGER' | 'SUPERADMIN';

export interface IUser extends Document {
  name: string;
  email: string;
  role: UserRole;
  tenantId?: mongoose.Types.ObjectId; // Null for Jobseekers & SuperAdmins; set for Company staff
  skills: string[];
  resumeText?: string;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: {
      type: String,
      enum: ['JOBSEEKER', 'RECRUITER', 'HIRING_MANAGER', 'SUPERADMIN'],
      default: 'JOBSEEKER',
    },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', index: true },
    skills: [{ type: String }],
    resumeText: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);