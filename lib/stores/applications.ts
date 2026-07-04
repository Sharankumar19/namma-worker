import { create } from 'zustand';
import { Application, ApplicationStatus } from '../generated/prisma';

interface ApplicationsState {
  applications: Application[];
  currentApplication: Application | null;
  isLoading: boolean;
  error: string | null;
  stats: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  };

  // Actions
  setApplications: (applications: Application[]) => void;
  setCurrentApplication: (application: Application | null) => void;
  addApplication: (application: Application) => void;
  updateApplication: (id: string, data: Partial<Application>) => void;
  removeApplication: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setStats: (stats: Partial<ApplicationsState['stats']>) => void;
}

export const useApplicationsStore = create<ApplicationsState>((set) => ({
  applications: [],
  currentApplication: null,
  isLoading: false,
  error: null,
  stats: {
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  },

  setApplications: (applications) => set({ applications }),
  setCurrentApplication: (currentApplication) => set({ currentApplication }),
  addApplication: (application) =>
    set((state) => ({
      applications: [application, ...state.applications],
      stats: {
        ...state.stats,
        total: state.stats.total + 1,
        pending: state.stats.pending + 1,
      },
    })),
  updateApplication: (id, data) =>
    set((state) => {
      const oldStatus = state.applications.find((a) => a.id === id)?.status;
      const newStatus = data.status as ApplicationStatus | undefined;

      let statsUpdate = {};
      if (oldStatus && newStatus && oldStatus !== newStatus) {
        statsUpdate = {
          [oldStatus.toLowerCase()]: Math.max(0, state.stats[oldStatus.toLowerCase() as keyof typeof state.stats] - 1),
          [newStatus.toLowerCase()]: state.stats[newStatus.toLowerCase() as keyof typeof state.stats] + 1,
        };
      }

      return {
        applications: state.applications.map((app) =>
          app.id === id ? { ...app, ...data } : app
        ),
        currentApplication:
          state.currentApplication?.id === id
            ? { ...state.currentApplication, ...data }
            : state.currentApplication,
        stats: { ...state.stats, ...statsUpdate },
      };
    }),
  removeApplication: (id) =>
    set((state) => ({
      applications: state.applications.filter((app) => app.id !== id),
      currentApplication:
        state.currentApplication?.id === id ? null : state.currentApplication,
    })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setStats: (stats) =>
    set((state) => ({ stats: { ...state.stats, ...stats } })),
}));

// Helper to get status label
export const getStatusLabel = (status: ApplicationStatus): string => {
  const labels: Record<ApplicationStatus, string> = {
    [ApplicationStatus.PENDING]: 'Pending',
    [ApplicationStatus.ACCEPTED]: 'Accepted',
    [ApplicationStatus.REJECTED]: 'Rejected',
    [ApplicationStatus.WITHDRAWN]: 'Withdrawn',
  };
  return labels[status] || status;
};

// Helper to get status color
export const getStatusColor = (status: ApplicationStatus): string => {
  const colors: Record<ApplicationStatus, string> = {
    [ApplicationStatus.PENDING]: 'text-yellow-600 bg-yellow-100',
    [ApplicationStatus.ACCEPTED]: 'text-green-600 bg-green-100',
    [ApplicationStatus.REJECTED]: 'text-red-600 bg-red-100',
    [ApplicationStatus.WITHDRAWN]: 'text-gray-600 bg-gray-100',
  };
  return colors[status] || 'text-gray-600 bg-gray-100';
};
