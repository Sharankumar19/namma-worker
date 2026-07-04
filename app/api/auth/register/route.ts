import { NextRequest, NextResponse } from 'next/server';
import { registerUser } from '@/lib/auth';
import { UserRole } from '@/lib/generated/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, phone, password, name, role, location, category, experience } = body;

    // Validation
    if (!email || !phone || !password || !name || !role) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required fields',
        },
        { status: 400 }
      );
    }

    if (!Object.values(UserRole).includes(role as UserRole)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid role',
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: 'Password must be at least 6 characters',
        },
        { status: 400 }
      );
    }

    const result = await registerUser({
      email,
      phone,
      password,
      name,
      role: role as UserRole,
      location,
      category,
      experience,
    });

    if (result.success) {
      const response = NextResponse.json(result, { status: 201 });
      // Set auth cookie
      response.cookies.set('token', result.token!, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });
      return response;
    }

    return NextResponse.json(result, { status: 400 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
