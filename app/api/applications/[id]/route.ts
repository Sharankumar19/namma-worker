import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { ApplicationStatus } from '@/lib/generated/prisma';

// GET /api/applications/[id] - Get application details
export async function GET(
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

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          include: {
            vendor: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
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
            email: true,
            phone: true,
            avatar: true,
            location: true,
            category: true,
            experience: true,
            rating: true,
            isVerified: true,
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        {
          success: false,
          message: 'Application not found',
        },
        { status: 404 }
      );
    }

    // Check access
    if (
      payload.role === 'WORKER' && application.workerId !== payload.userId ||
      payload.role === 'VENDOR' && application.job.vendorId !== payload.userId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      application,
    });
  } catch (error) {
    console.error('Get application error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// PUT /api/applications/[id] - Update application status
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

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          select: {
            vendorId: true,
            workersNeeded: true,
            workersHired: true,
            title: true,
            id: true,
          },
        },
        worker: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        {
          success: false,
          message: 'Application not found',
        },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { status, notes } = body;

    // Handle application based on user role
    if (payload.role === 'VENDOR') {
      // Vendor can accept/reject applications
      if (application.job.vendorId !== payload.userId) {
        return NextResponse.json(
          {
            success: false,
            message: 'Unauthorized',
          },
          { status: 403 }
        );
      }

      if (status && !Object.values(ApplicationStatus).includes(status)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid status',
          },
          { status: 400 }
        );
      }

      const updateData: Record<string, unknown> = {};
      if (status) updateData.status = status;
      if (notes !== undefined) updateData.notes = notes;

      // If accepting, check if workers needed is met
      if (status === ApplicationStatus.ACCEPTED) {
        if (application.job.workersHired >= application.job.workersNeeded) {
          return NextResponse.json(
            {
              success: false,
              message: 'Job already has required number of workers',
            },
            { status: 400 }
          );
        }

        // Increment workers hired
        await prisma.job.update({
          where: { id: application.job.id },
          data: { workersHired: { increment: 1 } },
        });
      }

      const updatedApplication = await prisma.application.update({
        where: { id },
        data: updateData,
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
          worker: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      });

      // Create notification for worker
      await prisma.notification.create({
        data: {
          type: 'APPLICATION',
          title: status === ApplicationStatus.ACCEPTED ? 'Application Accepted' : 'Application Rejected',
          message: `Your application for "${application.job.title}" has been ${status?.toLowerCase()}`,
          userId: application.worker.id,
          data: JSON.stringify({ applicationId: id, jobId: application.job.id, status }),
        },
      });

      return NextResponse.json({
        success: true,
        message: `Application ${status?.toLowerCase()}`,
        application: updatedApplication,
      });
    } else if (payload.role === 'WORKER') {
      // Worker can only withdraw their application
      if (application.workerId !== payload.userId) {
        return NextResponse.json(
          {
            success: false,
            message: 'Unauthorized',
          },
          { status: 403 }
        );
      }

      if (body.status !== ApplicationStatus.WITHDRAWN) {
        return NextResponse.json(
          {
            success: false,
            message: 'Workers can only withdraw applications',
          },
          { status: 400 }
        );
      }

      if (application.status !== ApplicationStatus.PENDING) {
        return NextResponse.json(
          {
            success: false,
            message: 'Can only withdraw pending applications',
          },
          { status: 400 }
        );
      }

      const updatedApplication = await prisma.application.update({
        where: { id },
        data: { status: ApplicationStatus.WITHDRAWN },
      });

      return NextResponse.json({
        success: true,
        message: 'Application withdrawn successfully',
        application: updatedApplication,
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Unauthorized',
      },
      { status: 403 }
    );
  } catch (error) {
    console.error('Update application error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
