import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/mongodb';
import Tenant from '@/models/Tenant';
import User, { UserRole } from '@/models/User';
import Job from '@/models/Job';
import { createSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { username, password, role } = (await req.json()) as {
      username?: string;
      password?: string;
      role: UserRole;
    };

    // 1. Validate Demo Credentials
    if (username?.trim().toLowerCase() !== 'admin' || password !== '1234') {
      return NextResponse.json(
        { error: 'Invalid credentials. Please use username "admin" and password "1234".' },
        { status: 401 }
      );
    }

    await connectDB();

    // 2. Seed initial Multi-Tenant data if database is empty
    let acme = await Tenant.findOne({ slug: 'acme-ai' });
    if (!acme) {
      acme = await Tenant.create({ name: 'Acme AI Labs', slug: 'acme-ai', plan: 'ENTERPRISE' });
      const globex = await Tenant.create({ name: 'Globex Cloud', slug: 'globex-cloud', plan: 'PRO' });

      const recruiter = await User.create({
        name: 'Sarah Jenkins (Acme Recruiter)',
        email: 'sarah@acme.ai',
        role: 'RECRUITER',
        tenantId: acme._id,
      });

      const globexRecruiter = await User.create({
        name: 'Marcus Vance (Globex Recruiter)',
        email: 'marcus@globex.io',
        role: 'RECRUITER',
        tenantId: globex._id,
      });

      await User.create({
        name: 'Alex Rivera (Full Stack Candidate)',
        email: 'alex.dev@example.com',
        role: 'JOBSEEKER',
        skills: ['TypeScript', 'React', 'Node.js', 'MongoDB', 'C#', 'System Architecture'],
        resumeText:
          'Software Engineer with 4 years of experience in C#/.NET, TypeScript, React, and Node.js. Built high-concurrency real-time systems, REST APIs, and scalable cloud architectures. Passionate about clean UI/UX and AI integration.',
      });

      await User.create({
        name: 'Platform SuperAdmin',
        email: 'admin@talentsync.io',
        role: 'SUPERADMIN',
      });

      await Job.create([
        {
          title: 'Senior Full Stack Engineer (Node.js / React)',
          description:
            'Build multi-tenant SaaS recruitment tools with Next.js, TypeScript, MongoDB, and AI matching pipelines.',
          location: 'Remote',
          salaryRange: '$130k - $160k',
          requiredSkills: ['TypeScript', 'React', 'Node.js', 'MongoDB', 'Next.js'],
          tenantId: acme._id,
          postedBy: recruiter._id,
        },
        {
          title: 'Backend Cloud Architect (AWS & Serverless)',
          description:
            'Design event-driven microservices and high-throughput APIs for enterprise clients.',
          location: 'Hybrid',
          salaryRange: '$145k - $175k',
          requiredSkills: ['Node.js', 'AWS', 'Microservices', 'MongoDB'],
          tenantId: globex._id,
          postedBy: globexRecruiter._id,
        },
      ]);
    }

    // 3. Find the requested demo user persona
    const targetRole = role || 'RECRUITER';
    const user = await User.findOne({ role: targetRole });

    if (!user) {
      return NextResponse.json({ error: 'Selected role persona not found' }, { status: 404 });
    }

    // 4. Create HTTP-Only JWT Session
    await createSession({
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId?.toString(),
    });

    return NextResponse.json({ user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete('talentsync_session');
  return NextResponse.json({ success: true });
}