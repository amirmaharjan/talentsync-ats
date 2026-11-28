import mongoose, { Schema, Document } from 'mongoose';

export interface IJob extends Document {
  title: string;
  description: string;
  location: string;
  salaryRange: string;
  requiredSkills: string[];
  tenantId: mongoose.Types.ObjectId;
  postedBy: mongoose.Types.ObjectId;
  status: 'OPEN' | 'CLOSED';
}

const JobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, default: 'Remote' },
    salaryRange: { type: String, default: '$100k - $130k' },
    requiredSkills: [{ type: String }],
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    postedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN' },
  },
  { timestamps: true }
);

export default mongoose.models.Job || mongoose.model<IJob>('Job', JobSchema);