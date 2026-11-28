import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Application from '@/models/Application';
import Job from '@/models/Job';
import User from '@/models/User';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    void Job;
    void User;

    const filter: Record<string, any> = {};
    if (session.role === 'RECRUITER' || session.role === 'HIRING_MANAGER') {
      filter.tenantId = session.tenantId; // Strict tenant isolation
    } else if (session.role === 'JOBSEEKER') {
      filter.candidateId = session.userId;
    }

    const applications = await Application.find(filter)
      .populate('jobId', 'title description requiredSkills')
      .populate('candidateId', 'name email skills')
      .sort({ createdAt: -1 });

    return NextResponse.json({ applications });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'JOBSEEKER') {
      return NextResponse.json({ error: 'Only Jobseekers can apply' }, { status: 403 });
    }

    await connectDB();
    const { jobId, resumeSnapshot } = await req.json();

    const job = await Job.findById(jobId);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    const application = await Application.create({
      jobId: job._id,
      candidateId: session.userId,
      tenantId: job.tenantId,
      resumeSnapshot,
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'You have already applied to this job' }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role === 'JOBSEEKER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const { applicationId, status } = await req.json();

    const updated = await Application.findOneAndUpdate(
      { _id: applicationId, ...(session.tenantId ? { tenantId: session.tenantId } : {}) },
      { status },
      { new: true }
    );

    return NextResponse.json({ application: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}