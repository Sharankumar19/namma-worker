import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { JobStatus, WorkerCategory } from '@/lib/generated/prisma';

// GET /api/jobs/[id] - Get job details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        vendor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            rating: true,
            totalReviews: true,
            location: true,
            isVerified: true,
          },
        },
        applications: {
          include: {
            worker: {
              select: {
                id: true,
                name: true,
                avatar: true,
                rating: true,
                location: true,
                category: true,
                experience: true,
                isVerified: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { applications: true },
        },
      },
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

    // Increment view count
    await prisma.job.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json({
      success: true,
      job,
    });
  } catch (error) {
    console.error('Get job error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// PUT /api/jobs/[id] - Update job (Vendor only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    // Check if job exists and belongs to vendor
    const existingJob = await prisma.job.findUnique({
      where: { id },
      select: { vendorId: true },
    });

    if (!existingJob) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job not found',
        },
        { status: 404 }
      );
    }

    if (existingJob.vendorId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    if (body.title) updateData.title = body.title;
    if (body.category && Object.values(WorkerCategory).includes(body.category)) {
      updateData.category = body.category;
    }
    if (body.description) updateData.description = body.description;
    if (body.salary) updateData.salary = parseInt(body.salary);
    if (body.location) updateData.location = body.location;
    if (body.address !== undefined) updateData.address = body.address;
    if (body.phone) updateData.phone = body.phone;
    if (body.workersNeeded) updateData.workersNeeded = parseInt(body.workersNeeded);
    if (body.workDuration) updateData.workDuration = body.workDuration;
    if (body.startDate) updateData.startDate = new Date(body.startDate);
    if (body.endDate !== undefined) updateData.endDate = body.endDate ? new Date(body.endDate) : null;
    if (body.status && Object.values(JobStatus).includes(body.status)) {
      updateData.status = body.status;
    }
    if (body.requirements !== undefined) updateData.requirements = body.requirements;
    if (body.benefits !== undefined) updateData.benefits = body.benefits;
    if (body.priority) updateData.priority = body.priority;

    const job = await prisma.job.update({
      where: { id },
      data: updateData,
      include: {
        vendor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            rating: true,
            location: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Job updated successfully',
      job,
    });
  } catch (error) {
    console.error('Update job error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// DELETE /api/jobs/[id] - Delete job (Vendor only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    // Check if job exists and belongs to vendor
    const existingJob = await prisma.job.findUnique({
      where: { id },
      select: { vendorId: true },
    });

    if (!existingJob) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job not found',
        },
        { status: 404 }
      );
    }

    if (existingJob.vendorId !== payload.userId && payload.role !== 'ADMIN') {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 403 }
      );
    }

    // Soft delete by setting isActive to false
    await prisma.job.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    console.error('Delete job error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
