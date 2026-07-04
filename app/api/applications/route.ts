import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { ApplicationStatus } from '@/lib/generated/prisma';

// GET /api/applications - List applications
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') ||
      request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'Not authenticated',
        },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid token',
        },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as ApplicationStatus | null;
    const jobId = searchParams.get('jobId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Build where clause based on user role
    const where: Record<string, unknown> = {};

    if (payload.role === 'VENDOR') {
      // Vendor sees applications for their jobs
      if (jobId) {
        where.jobId = jobId;
        // Verify job belongs to vendor
        const job = await prisma.job.findFirst({
          where: { id: jobId, vendorId: payload.userId },
        });
        if (!job) {
          return NextResponse.json(
            {
              success: false,
              message: 'Job not found',
            },
            { status: 404 }
          );
        }
      } else {
        // Get all applications for vendor's jobs
        const vendorJobs = await prisma.job.findMany({
          where: { vendorId: payload.userId },
          select: { id: true },
        });
        where.jobId = { in: vendorJobs.map((j) => j.id) };
      }
    } else if (payload.role === 'WORKER') {
      // Worker sees their own applications
      where.workerId = payload.userId;
    }

    if (status && Object.values(ApplicationStatus).includes(status)) {
      where.status = status;
    }

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        include: {
          job: {
            include: {
              vendor: {
                select: {
                  id: true,
                  name: true,
                  avatar: true,
                  location: true,
                  rating: true,
                  isVerified: true,
                },
              },
            },
          },
          worker: {
            select: {
              id: true,
              name: true,
              avatar: true,
              location: true,
              category: true,
              experience: true,
              rating: true,
              isVerified: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.application.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      applications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get applications error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// POST /api/applications - Apply for a job (Worker only)
export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') ||
      request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'Not authenticated',
        },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== 'WORKER') {
      return NextResponse.json(
        {
          success: false,
          message: 'Only workers can apply for jobs',
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { jobId, message, proposedSalary, experience, availability } = body;

    if (!jobId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job ID is required',
        },
        { status: 400 }
      );
    }

    // Check if job exists and is open
    const job = await prisma.job.findFirst({
      where: { id: jobId, status: 'OPEN', isActive: true },
    });

    if (!job) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job not found or not accepting applications',
        },
        { status: 404 }
      );
    }

    // Check if already applied
    const existingApplication = await prisma.application.findUnique({
      where: {
        jobId_workerId: {
          jobId,
          workerId: payload.userId,
        },
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        {
          success: false,
          message: 'You have already applied for this job',
        },
        { status: 400 }
      );
    }

    // Create application
    const application = await prisma.application.create({
      data: {
        jobId,
        workerId: payload.userId,
        message,
        proposedSalary: proposedSalary ? parseInt(proposedSalary) : undefined,
        experience,
        availability: availability ? new Date(availability) : undefined,
      },
      include: {
        job: {
          include: {
            vendor: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // Update job apply count
    await prisma.job.update({
      where: { id: jobId },
      data: { applyCount: { increment: 1 } },
    });

    // Create notification for vendor
    await prisma.notification.create({
      data: {
        type: 'APPLICATION',
        title: 'New Application',
        message: `New application received for "${job.title}"`,
        userId: job.vendorId,
        data: JSON.stringify({ applicationId: application.id, jobId }),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully',
      application,
    }, { status: 201 });
  } catch (error) {
    console.error('Create application error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
