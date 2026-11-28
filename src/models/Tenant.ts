import mongoose, { Schema, Document } from 'mongoose';

export interface ITenant extends Document {
  name: string;
  slug: string; // e.g., "acme-corp"
  plan: 'FREE' | 'PRO' | 'ENTERPRISE';
  createdAt: Date;
}

const TenantSchema = new Schema<ITenant>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    plan: { type: String, enum: ['FREE', 'PRO', 'ENTERPRISE'], default: 'PRO' },
  },
  { timestamps: true }
);

export default mongoose.models.Tenant || mongoose.model<ITenant>('Tenant', TenantSchema);