import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

// GET /api/conversations - List conversations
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

    // Get conversations where user is either vendor or worker
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { vendorId: payload.userId },
          { workerId: payload.userId },
        ],
      },
      include: {
        vendor: {
          select: {
            id: true,
            name: true,
            avatar: true,
            isOnline: true,
            lastSeen: true,
          },
        },
        worker: {
          select: {
            id: true,
            name: true,
            avatar: true,
            isOnline: true,
            lastSeen: true,
            category: true,
          },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    });

    // Format conversations with unread count
    const formattedConversations = conversations.map((conv) => {
      const isVendor = conv.vendorId === payload.userId;
      const unreadCount = isVendor ? conv.unreadVendor : conv.unreadWorker;
      const otherUser = isVendor ? conv.worker : conv.vendor;

      return {
        ...conv,
        unreadCount,
        otherUser,
      };
    });

    return NextResponse.json({
      success: true,
      conversations: formattedConversations,
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// POST /api/conversations - Start a new conversation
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
    const { vendorId, workerId } = body;

    // Determine the other user
    let targetVendorId = vendorId;
    let targetWorkerId = workerId;

    if (payload.role === 'VENDOR') {
      targetVendorId = payload.userId;
    } else {
      targetWorkerId = payload.userId;
    }

    if (!targetVendorId || !targetWorkerId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Vendor ID and Worker ID are required',
        },
        { status: 400 }
      );
    }

    // Check if conversation already exists
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        vendorId: targetVendorId,
        workerId: targetWorkerId,
      },
      include: {
        vendor: {
          select: {
            id: true,
            name: true,
            avatar: true,
            isOnline: true,
          },
        },
        worker: {
          select: {
            id: true,
            name: true,
            avatar: true,
            isOnline: true,
            category: true,
          },
        },
      },
    });

    if (existingConversation) {
      return NextResponse.json({
        success: true,
        conversation: existingConversation,
      });
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        vendorId: targetVendorId,
        workerId: targetWorkerId,
      },
      include: {
        vendor: {
          select: {
            id: true,
            name: true,
            avatar: true,
            isOnline: true,
          },
        },
        worker: {
          select: {
            id: true,
            name: true,
            avatar: true,
            isOnline: true,
            category: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      conversation,
    }, { status: 201 });
  } catch (error) {
    console.error('Create conversation error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
