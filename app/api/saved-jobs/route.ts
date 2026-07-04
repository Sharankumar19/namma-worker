import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

// GET /api/saved-jobs - List saved jobs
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

    const savedJobs = await prisma.savedJob.findMany({
      where: { userId: payload.userId },
      include: {
        job: {
          include: {
            vendor: {
              select: {
                id: true,
                name: true,
                avatar: true,
                rating: true,
                location: true,
                isVerified: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      savedJobs,
    });
  } catch (error) {
    console.error('Get saved jobs error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// POST /api/saved-jobs - Save a job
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
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid token',
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job ID is required',
        },
        { status: 400 }
      );
    }

    // Check if already saved
    const existing = await prisma.savedJob.findUnique({
      where: {
        userId_jobId: {
          userId: payload.userId,
          jobId,
        },
      },
    });

    if (existing) {
      // Remove saved job
      await prisma.savedJob.delete({
        where: { id: existing.id },
      });

      return NextResponse.json({
        success: true,
        message: 'Job removed from saved',
        saved: false,
      });
    }

    // Save job
    const savedJob = await prisma.savedJob.create({
      data: {
        userId: payload.userId,
        jobId,
      },
      include: {
        job: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Job saved successfully',
      savedJob,
      saved: true,
    }, { status: 201 });
  } catch (error) {
    console.error('Save job error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// DELETE /api/saved-jobs - Remove saved job
export async function DELETE(request: NextRequest) {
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
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job ID is required',
        },
        { status: 400 }
      );
    }

    await prisma.savedJob.delete({
      where: {
        userId_jobId: {
          userId: payload.userId,
          jobId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Job removed from saved',
    });
  } catch (error) {
    console.error('Delete saved job error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
