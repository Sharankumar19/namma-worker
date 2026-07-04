import { create } from 'zustand';
import { Job, WorkerCategory, JobStatus } from '../generated/prisma';

export interface JobFilters {
  category?: WorkerCategory;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  status?: JobStatus;
  search?: string;
}

interface JobsState {
  jobs: Job[];
  featuredJobs: Job[];
  currentJob: Job | null;
  isLoading: boolean;
  error: string | null;
  filters: JobFilters;
  totalJobs: number;
  currentPage: number;
  totalPages: number;

  // Actions
  setJobs: (jobs: Job[]) => void;
  setFeaturedJobs: (jobs: Job[]) => void;
  setCurrentJob: (job: Job | null) => void;
  addJob: (job: Job) => void;
  updateJob: (id: string, data: Partial<Job>) => void;
  removeJob: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: Partial<JobFilters>) => void;
  clearFilters: () => void;
  setPagination: (total: number, page: number, pages: number) => void;
}

const defaultFilters: JobFilters = {
  category: undefined,
  location: undefined,
  salaryMin: undefined,
  salaryMax: undefined,
  status: JobStatus.OPEN,
  search: undefined,
};

export const useJobsStore = create<JobsState>((set) => ({
  jobs: [],
  featuredJobs: [],
  currentJob: null,
  isLoading: false,
  error: null,
  filters: defaultFilters,
  totalJobs: 0,
  currentPage: 1,
  totalPages: 1,

  setJobs: (jobs) => set({ jobs }),
  setFeaturedJobs: (featuredJobs) => set({ featuredJobs }),
  setCurrentJob: (currentJob) => set({ currentJob }),
  addJob: (job) => set((state) => ({ jobs: [job, ...state.jobs] })),
  updateJob: (id, data) =>
    set((state) => ({
      jobs: state.jobs.map((job) => (job.id === id ? { ...job, ...data } : job)),
      currentJob: state.currentJob?.id === id ? { ...state.currentJob, ...data } : state.currentJob,
    })),
  removeJob: (id) =>
    set((state) => ({
      jobs: state.jobs.filter((job) => job.id !== id),
      currentJob: state.currentJob?.id === id ? null : state.currentJob,
    })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters }, currentPage: 1 })),
  clearFilters: () => set({ filters: defaultFilters, currentPage: 1 }),
  setPagination: (totalJobs, currentPage, totalPages) =>
    set({ totalJobs, currentPage, totalPages }),
}));

// Helper to get category label
export const getCategoryLabel = (category: WorkerCategory): string => {
  const labels: Record<WorkerCategory, string> = {
    [WorkerCategory.BUILDING_HELPER]: 'Building Helper',
    [WorkerCategory.MASON]: 'Mason',
    [WorkerCategory.ELECTRICIAN]: 'Electrician',
    [WorkerCategory.PLUMBER]: 'Plumber',
    [WorkerCategory.PAINTER]: 'Painter',
    [WorkerCategory.CARPENTER]: 'Carpenter',
    [WorkerCategory.WELDER]: 'Welder',
    [WorkerCategory.CLEANER]: 'Cleaner',
    [WorkerCategory.DRIVER]: 'Driver',
    [WorkerCategory.OTHER]: 'Other',
  };
  return labels[category] || category;
};

// Helper to get status color
export const getStatusColor = (status: JobStatus): string => {
  const colors: Record<JobStatus, string> = {
    [JobStatus.OPEN]: 'text-green-600 bg-green-100',
    [JobStatus.IN_PROGRESS]: 'text-blue-600 bg-blue-100',
    [JobStatus.COMPLETED]: 'text-gray-600 bg-gray-100',
    [JobStatus.CLOSED]: 'text-red-600 bg-red-100',
  };
  return colors[status] || 'text-gray-600 bg-gray-100';
};
