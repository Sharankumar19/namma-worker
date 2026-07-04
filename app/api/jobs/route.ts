import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { WorkerCategory, JobStatus } from '@/lib/generated/prisma';

// GET /api/jobs - List all jobs with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') as WorkerCategory | null;
    const location = searchParams.get('location');
    const salaryMin = searchParams.get('salaryMin') ? parseInt(searchParams.get('salaryMin')!) : null;
    const salaryMax = searchParams.get('salaryMax') ? parseInt(searchParams.get('salaryMax')!) : null;
    const status = searchParams.get('status') as JobStatus | null;
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const vendorId = searchParams.get('vendorId');

    const skip = (page - 1) * limit;

    // Build where clause
    const where: Record<string, unknown> = {
      isActive: true,
    };

    if (category && Object.values(WorkerCategory).includes(category)) {
      where.category = category;
    }

    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive',
      };
    }

    if (salaryMin !== null || salaryMax !== null) {
      const salaryFilter: Record<string, number> = {};
      if (salaryMin !== null) salaryFilter.gte = salaryMin;
      if (salaryMax !== null) salaryFilter.lte = salaryMax;
      where.salary = salaryFilter;
    }

    if (status && Object.values(JobStatus).includes(status)) {
      where.status = status;
    } else {
      where.status = JobStatus.OPEN;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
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
              isVerified: true,
            },
          },
        },
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'desc' },
        ],
        skip,
        take: limit,
      }),
      prisma.job.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      jobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// POST /api/jobs - Create new job (Vendor only)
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
    if (!payload || payload.role !== 'VENDOR') {
      return NextResponse.json(
        {
          success: false,
          message: 'Only vendors can post jobs',
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      category,
      description,
      salary,
      salaryType,
      location,
      address,
      phone,
      workersNeeded,
      workDuration,
      startDate,
      endDate,
      requirements,
      benefits,
      priority,
    } = body;

    // Validation
    if (!title || !category || !description || !salary || !location || !phone || !workersNeeded || !workDuration || !startDate) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required fields',
        },
        { status: 400 }
      );
    }

    const job = await prisma.job.create({
      data: {
        title,
        category: category as WorkerCategory,
        description,
        salary: parseInt(salary),
        salaryType: salaryType || 'DAILY',
        location,
        address,
        phone,
        workersNeeded: parseInt(workersNeeded),
        workDuration,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        requirements,
        benefits,
        priority: priority || 'NORMAL',
        vendorId: payload.userId,
      },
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
            isVerified: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Job posted successfully',
      job,
    }, { status: 201 });
  } catch (error) {
    console.error('Create job error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
