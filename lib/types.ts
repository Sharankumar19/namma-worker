import { User, Job, Application, Conversation, Message, Notification, SavedJob, WorkerCategory, JobStatus, ApplicationStatus, UserRole } from './generated/prisma';

export type {
  User,
  Job,
  Application,
  Conversation,
  Message,
  Notification,
  SavedJob,
};

export { WorkerCategory, JobStatus, ApplicationStatus, UserRole };

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  phone: string;
  password: string;
  name: string;
  role: UserRole;
  location?: string;
  category?: WorkerCategory;
  experience?: number;
}

// Job Types
export interface JobFilters {
  category?: WorkerCategory;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  status?: JobStatus;
  search?: string;
}

export interface CreateJobData {
  title: string;
  category: WorkerCategory;
  description: string;
  salary: number;
  salaryType?: string;
  location: string;
  address?: string;
  phone: string;
  workersNeeded: number;
  workDuration: string;
  startDate: Date;
  requirements?: string;
  benefits?: string;
  priority?: string;
}

export interface UpdateJobData extends Partial<CreateJobData> {
  status?: JobStatus;
}

// Application Types
export interface CreateApplicationData {
  jobId: string;
  message?: string;
  proposedSalary?: number;
  experience?: string;
}

export interface UpdateApplicationData {
  status?: ApplicationStatus;
  notes?: string;
}

// Chat Types
export interface CreateMessageData {
  conversationId: string;
  content: string;
  type?: string;
  mediaUrl?: string;
}

// Notification Types
export interface CreateNotificationData {
  type: string;
  title: string;
  message: string;
  userId: string;
  data?: string;
}

// Dashboard Stats Types
export interface VendorDashboardStats {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  totalApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
  totalWorkersHired: number;
}

export interface WorkerDashboardStats {
  totalApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
  savedJobs: number;
  totalJobsApplied: number;
}

// Socket Events
export interface SocketEvents {
  // Client to Server
  join_conversation: (conversationId: string) => void;
  leave_conversation: (conversationId: string) => void;
  send_message: (data: CreateMessageData) => void;
  typing_start: (conversationId: string) => void;
  typing_stop: (conversationId: string) => void;
  mark_read: (conversationId: string) => void;

  // Server to Client
  receive_message: (message: Message) => void;
  user_typing: (data: { conversationId: string; userId: string }) => void;
  user_online: (data: { userId: string; isOnline: boolean }) => void;
  message_read: (data: { conversationId: string; messageId: string }) => void;
  new_notification: (notification: Notification) => void;
}

// Form Types
export interface JobFormData {
  title: string;
  category: WorkerCategory;
  description: string;
  salary: number;
  location: string;
  phone: string;
  workersNeeded: number;
  workDuration: string;
  startDate: string;
  requirements: string;
  benefits: string;
}

// Localization
export type Language = 'en' | 'ta';

export interface TranslationStrings {
  [key: string]: {
    en: string;
    ta: string;
  };
}
