import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Job from '@/models/Job';
import Tenant from '@/models/Tenant'; // Ensure Tenant model is registered for .populate()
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