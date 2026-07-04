import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

// GET /api/messages - Get messages for a conversation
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
    const conversationId = searchParams.get('conversationId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = (page - 1) * limit;

    if (!conversationId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Conversation ID is required',
        },
        { status: 400 }
      );
    }

    // Verify user is part of conversation
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return NextResponse.json(
        {
          success: false,
          message: 'Conversation not found',
        },
        { status: 404 }
      );
    }

    if (conversation.vendorId !== payload.userId && conversation.workerId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 403 }
      );
    }

    // Get messages
    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          receiver: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.message.count({ where: { conversationId } }),
    ]);

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        receiverId: payload.userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Update conversation unread count
    const isVendor = conversation.vendorId === payload.userId;
    await prisma.conversation.update({
      where: { id: conversationId },
      data: isVendor ? { unreadVendor: 0 } : { unreadWorker: 0 },
    });

    // Return messages in chronological order (oldest first)
    return NextResponse.json({
      success: true,
      messages: messages.reverse(),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// POST /api/messages - Send a message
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
    const { conversationId, content, type, mediaUrl } = body;

    if (!conversationId || !content) {
      return NextResponse.json(
        {
          success: false,
          message: 'Conversation ID and content are required',
        },
        { status: 400 }
      );
    }

    // Verify user is part of conversation
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return NextResponse.json(
        {
          success: false,
          message: 'Conversation not found',
        },
        { status: 404 }
      );
    }

    if (conversation.vendorId !== payload.userId && conversation.workerId !== payload.userId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 403 }
      );
    }

    // Determine receiver
    const receiverId = conversation.vendorId === payload.userId
      ? conversation.workerId
      : conversation.vendorId;

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId,
        content,
        type: type || 'TEXT',
        mediaUrl,
        senderId: payload.userId,
        receiverId,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Update conversation
    const isVendor = conversation.vendorId === payload.userId;
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessage: content,
        lastMessageAt: new Date(),
        unreadVendor: isVendor ? conversation.unreadVendor : conversation.unreadVendor + 1,
        unreadWorker: isVendor ? conversation.unreadWorker + 1 : conversation.unreadWorker,
      },
    });

    // Create notification for receiver
    await prisma.notification.create({
      data: {
        type: 'MESSAGE',
        title: 'New Message',
        message: `New message from ${payload.name}`,
        userId: receiverId,
        data: JSON.stringify({ conversationId, messageId: message.id }),
      },
    });

    return NextResponse.json({
      success: true,
      message,
    }, { status: 201 });
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
