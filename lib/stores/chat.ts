import { create } from 'zustand';
import { Conversation, Message } from '../generated/prisma';

interface TypingUser {
  userId: string;
  conversationId: string;
}

interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  typingUsers: TypingUser[];
  onlineUsers: Set<string>;
  unreadCounts: Record<string, number>;
  isConnected: boolean;

  // Actions
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, data: Partial<Conversation>) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  prependMessages: (messages: Message[]) => void;
  markMessagesAsRead: (conversationId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setTyping: (userId: string, conversationId: string, isTyping: boolean) => void;
  setOnlineUser: (userId: string, isOnline: boolean) => void;
  setUnreadCount: (conversationId: string, count: number) => void;
  decrementUnread: (conversationId: string) => void;
  setConnected: (connected: boolean) => void;
  clearAll: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  isLoading: false,
  error: null,
  typingUsers: [],
  onlineUsers: new Set(),
  unreadCounts: {},
  isConnected: false,

  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (currentConversation) => set({ currentConversation }),
  addConversation: (conversation) =>
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    })),
  updateConversation: (id, data) =>
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === id ? { ...conv, ...data } : conv
      ),
      currentConversation:
        state.currentConversation?.id === id
          ? { ...state.currentConversation, ...data }
          : state.currentConversation,
    })),

  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  prependMessages: (messages) =>
    set((state) => ({
      messages: [...messages, ...state.messages],
    })),
  markMessagesAsRead: (conversationId) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.conversationId === conversationId ? { ...msg, isRead: true, readAt: new Date() } : msg
      ),
    })),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  setTyping: (userId, conversationId, isTyping) =>
    set((state) => {
      if (isTyping) {
        const exists = state.typingUsers.some(
          (u) => u.userId === userId && u.conversationId === conversationId
        );
        if (exists) return state;
        return {
          typingUsers: [...state.typingUsers, { userId, conversationId }],
        };
      }
      return {
        typingUsers: state.typingUsers.filter(
          (u) => !(u.userId === userId && u.conversationId === conversationId)
        ),
      };
    }),

  setOnlineUser: (userId, isOnline) =>
    set((state) => {
      const newOnlineUsers = new Set(state.onlineUsers);
      if (isOnline) {
        newOnlineUsers.add(userId);
      } else {
        newOnlineUsers.delete(userId);
      }
      return { onlineUsers: newOnlineUsers };
    }),

  setUnreadCount: (conversationId, count) =>
    set((state) => ({
      unreadCounts: { ...state.unreadCounts, [conversationId]: count },
    })),

  decrementUnread: (conversationId) =>
    set((state) => ({
      unreadCounts: {
        ...state.unreadCounts,
        [conversationId]: Math.max(0, (state.unreadCounts[conversationId] || 0) - 1),
      },
    })),

  setConnected: (isConnected) => set({ isConnected }),

  clearAll: () =>
    set({
      conversations: [],
      currentConversation: null,
      messages: [],
      typingUsers: [],
      onlineUsers: new Set(),
      unreadCounts: {},
    }),
}));

// Helper to format time
export const formatMessageTime = (date: Date | string): string => {
  const d = new Date(date);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  } else {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
};
