import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Job from '@/models/Job';
import Tenant from '@/models/Tenant'; // Ensure Tenant model is registered for .populate()
import Application from '@/models/Application';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    await connectDB();
    // Touch Tenant so Mongoose registers the schema before populate
    void Tenant;

    const session = await getSession();
    const query: Record<string, any> = { status: 'OPEN' };

    // Multi-tenant isolation: Recruiters only see their own company's jobs
    if (session?.role === 'RECRUITER' && session.tenantId) {
      query.tenantId = session.tenantId;
    }

    const jobs = await Job.find(query)
      .populate('tenantId', 'name slug')
      .sort({ createdAt: -1 });

    return NextResponse.json({ jobs, currentUser: session });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'RECRUITER' && session.role !== 'HIRING_MANAGER')) {
      return NextResponse.json({ error: 'Unauthorized: Recruiter role required' }, { status: 403 });
    }

    await connectDB();
    const body = await req.json();

    const newJob = await Job.create({
      title: body.title,
      description: body.description,
      location: body.location || 'Remote',
      salaryRange: body.salaryRange || '$120k - $150k',
      requiredSkills: body.requiredSkills || [],
      tenantId: session.tenantId,
      postedBy: session.userId,
    });

    return NextResponse.json({ job: newJob }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'RECRUITER' && session.role !== 'HIRING_MANAGER')) {
      return NextResponse.json({ error: 'Unauthorized: Recruiter role required' }, { status: 403 });
    }

    await connectDB();
    const { jobId, title, description, location, salaryRange, requiredSkills } = await req.json();

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    // Strict tenant isolation: ensure the job belongs to the recruiter's tenant
    const updatedJob = await Job.findOneAndUpdate(
      { _id: jobId, tenantId: session.tenantId },
      {
        title,
        description,
        location,
        salaryRange,
        requiredSkills,
      },
      { new: true }
    );

    if (!updatedJob) {
      return NextResponse.json({ error: 'Job not found or access denied' }, { status: 404 });
    }

    return NextResponse.json({ job: updatedJob });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'RECRUITER' && session.role !== 'HIRING_MANAGER')) {
      return NextResponse.json({ error: 'Unauthorized: Recruiter role required' }, { status: 403 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    // Strict tenant isolation: only delete if tenantId matches
    const deletedJob = await Job.findOneAndDelete({
      _id: jobId,
      tenantId: session.tenantId,
    });

    if (!deletedJob) {
      return NextResponse.json({ error: 'Job not found or access denied' }, { status: 404 });
    }

    // Clean up orphaned applications tied to the deleted job
    await Application.deleteMany({ jobId: deletedJob._id });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}