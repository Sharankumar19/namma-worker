// import { NextRequest, NextResponse } from 'next/server';
// import { loginUser } from '@/lib/auth';

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();
//     const { email, password } = body;

//     // Validation
//     if (!email || !password) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: 'Email and password are required',
//         },
//         { status: 400 }
//       );
//     }

//     const result = await loginUser(email, password);

//     if (result.success) {
//       const response = NextResponse.json(result, { status: 200 });
//       // Set auth cookie
//       response.cookies.set('token', result.token!, {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === 'production',
//         sameSite: 'lax',
//         maxAge: 60 * 60 * 24 * 7, // 7 days
//         path: '/',
//       });
//       return response;
//     }

//     return NextResponse.json(result, { status: 401 });
//   } catch (error) {
//     console.error('Login error:', error);
//     return NextResponse.json(
//       {
//         success: false,
//         message: 'Internal server error',
//       },
//       { status: 500 }
//     );
//   }
// }


import { NextRequest, NextResponse } from 'next/server';

const users = [
  {
    id: '1',
    email: 'admin@nammaworker.com',
    password: 'password123',
    name: 'Admin User',
    role: 'ADMIN',
  },
  {
    id: '2',
    email: 'vendor1@nammaworker.com',
    password: 'password123',
    name: 'Demo Vendor',
    role: 'VENDOR',
  },
  {
    id: '3',
    email: 'worker1@nammaworker.com',
    password: 'password123',
    name: 'Demo Worker',
    role: 'WORKER',
  },
];

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email or password',
        },
        { status: 401 }
      );
    }

    const { password: _, ...safeUser } = user;

    const response = NextResponse.json(
      {
        success: true,
        token: 'fake-jwt-token',
        user: safeUser,
      },
      { status: 200 }
    );

    response.cookies.set('token', 'fake-jwt-token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
