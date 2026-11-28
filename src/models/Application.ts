import mongoose, { Schema, Document } from 'mongoose';

export type ApplicationStatus = 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'REJECTED';

export interface IApplication extends Document {
  jobId: mongoose.Types.ObjectId;
  candidateId: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId; // Denormalized for fast multi-tenant queries
  resumeSnapshot: string;
  status: ApplicationStatus;
  aiMatchScore?: number;
  aiSummary?: string[];
}

const ApplicationSchema = new Schema<IApplication>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    candidateId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    resumeSnapshot: { type: String, required: true },
    status: {
      type: String,
      enum: ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED'],
      default: 'APPLIED',
    },
    aiMatchScore: { type: Number },
    aiSummary: [{ type: String }],
  },
  { timestamps: true }
);

// Prevent duplicate applications to the same job
ApplicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

export default mongoose.models.Application || mongoose.model<IApplication>('Application', ApplicationSchema);