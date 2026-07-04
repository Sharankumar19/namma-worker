import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { prisma } from './prisma';

interface SocketData {
  userId: string;
  userRole: string;
}

interface OnlineUser {
  userId: string;
  socketId: string;
  role: string;
}

let io: SocketIOServer | null = null;
const onlineUsers = new Map<string, OnlineUser>();

export function initSocketIO(server: HttpServer) {
  if (io) return io;

  io = new SocketIOServer(server, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', async (socket: Socket) => {
    const userId = socket.handshake.auth.userId || socket.handshake.query.userId;
    const userRole = socket.handshake.auth.role || socket.handshake.query.role;

    if (!userId) {
      socket.disconnect();
      return;
    }

    // Store user connection
    onlineUsers.set(userId, {
      userId,
      socketId: socket.id,
      role: userRole || 'WORKER',
    });

    // Update user online status
    await prisma.user.update({
      where: { id: userId },
      data: { isOnline: true, lastSeen: new Date() },
    });

    // Broadcast user online status
    io?.emit('user_online', { userId, isOnline: true });

    console.log(`User connected: ${userId}`);

    // Join user's personal room for notifications
    socket.join(`user:${userId}`);

    // Handle joining conversation
    socket.on('join_conversation', async (conversationId: string) => {
      socket.join(`conversation:${conversationId}`);
      console.log(`User ${userId} joined conversation ${conversationId}`);

      // Mark messages as read
      await prisma.message.updateMany({
        where: {
          conversationId,
          receiverId: userId,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      // Reset unread count in conversation
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });

      if (conversation) {
        const isVendor = conversation.vendorId === userId;
        await prisma.conversation.update({
          where: { id: conversationId },
          data: isVendor ? { unreadVendor: 0 } : { unreadWorker: 0 },
        });
      }
    });

    // Handle leaving conversation
    socket.on('leave_conversation', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`User ${userId} left conversation ${conversationId}`);
    });

    // Handle sending message
    socket.on('send_message', async (data: {
      conversationId: string;
      content: string;
      type?: string;
      mediaUrl?: string;
    }) => {
      try {
        const conversation = await prisma.conversation.findUnique({
          where: { id: data.conversationId },
        });

        if (!conversation) {
          socket.emit('error', { message: 'Conversation not found' });
          return;
        }

        // Determine receiver
        const receiverId = conversation.vendorId === userId
          ? conversation.workerId
          : conversation.vendorId;

        // Create message
        const message = await prisma.message.create({
          data: {
            content: data.content,
            type: data.type || 'TEXT',
            mediaUrl: data.mediaUrl,
            conversationId: data.conversationId,
            senderId: userId,
            receiverId,
          },
        });

        // Update conversation
        const isInVendor = conversation.vendorId === userId;
        await prisma.conversation.update({
          where: { id: data.conversationId },
          data: {
            lastMessage: data.content,
            lastMessageAt: new Date(),
            unreadVendor: isInVendor ? conversation.unreadVendor : conversation.unreadVendor + 1,
            unreadWorker: isInVendor ? conversation.unreadWorker + 1 : conversation.unreadWorker,
          },
        });

        // Emit message to conversation room
        io?.to(`conversation:${data.conversationId}`).emit('receive_message', message);

        // Emit notification to receiver's personal room
        io?.to(`user:${receiverId}`).emit('new_message', {
          conversationId: data.conversationId,
          message,
        });
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing start
    socket.on('typing_start', (conversationId: string) => {
      socket.to(`conversation:${conversationId}`).emit('user_typing', {
        conversationId,
        userId,
      });
    });

    // Handle typing stop
    socket.on('typing_stop', (conversationId: string) => {
      socket.to(`conversation:${conversationId}`).emit('user_stop_typing', {
        conversationId,
        userId,
      });
    });

    // Handle mark as read
    socket.on('mark_read', async (conversationId: string) => {
      await prisma.message.updateMany({
        where: {
          conversationId,
          receiverId: userId,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      socket.to(`conversation:${conversationId}`).emit('messages_read', {
        conversationId,
        readBy: userId,
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      onlineUsers.delete(userId);

      // Update user offline status
      await prisma.user.update({
        where: { id: userId },
        data: {
          isOnline: false,
          lastSeen: new Date(),
        },
      });

      // Broadcast user offline status
      io?.emit('user_online', { userId, isOnline: false });

      console.log(`User disconnected: ${userId}`);
    });
  });

  return io;
}

export function getIO() {
  return io;
}

export function getOnlineUsers() {
  return onlineUsers;
}

export function isUserOnline(userId: string) {
  return onlineUsers.has(userId);
}

export { io };
