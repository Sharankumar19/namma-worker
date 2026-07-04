'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  LayoutDashboard, Briefcase, Users, MessageCircle, TrendingUp,
  Clock, CheckCircle2, XCircle, IndianRupee, MapPin, ArrowRight,
  Star, Bell
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuthStore } from '@/lib/stores';
import { UserRole } from '@/lib/generated/prisma';

interface DashboardStats {
  totalJobs?: number;
  activeJobs?: number;
  completedJobs?: number;
  totalApplications?: number;
  pendingApplications?: number;
  acceptedApplications?: number;
  savedJobs?: number;
}

interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  createdAt: string;
  status?: string;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({});
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchDashboardData();
    }
  }, [user?.id]);

  const fetchDashboardData = async () => {
    try {
      // Fetch stats based on role
      if (user?.role === 'VENDOR') {
        // Fetch vendor stats
        const jobsRes = await fetch('/api/jobs?vendorId=' + user.id);
        const jobsData = await jobsRes.json();
        const applicationsRes = await fetch('/api/applications');
        const applicationsData = await applicationsRes.json();

        const jobs = jobsData.jobs || [];
        const applications = applicationsData.applications || [];

        setStats({
          totalJobs: jobs.length,
          activeJobs: jobs.filter((j: { status: string }) => j.status === 'OPEN' || j.status === 'IN_PROGRESS').length,
          completedJobs: jobs.filter((j: { status: string }) => j.status === 'COMPLETED').length,
          totalApplications: applications.length,
          pendingApplications: applications.filter((a: { status: string }) => a.status === 'PENDING').length,
          acceptedApplications: applications.filter((a: { status: string }) => a.status === 'ACCEPTED').length,
        });
      } else {
        // Fetch worker stats
        const applicationsRes = await fetch('/api/applications');
        const applicationsData = await applicationsRes.json();
        const savedRes = await fetch('/api/saved-jobs');
        const savedData = await savedRes.json();

        const applications = applicationsData.applications || [];

        setStats({
          totalApplications: applications.length,
          pendingApplications: applications.filter((a: { status: string }) => a.status === 'PENDING').length,
          acceptedApplications: applications.filter((a: { status: string }) => a.status === 'ACCEPTED').length,
          savedJobs: savedData.savedJobs?.length || 0,
        } as DashboardStats);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const vendorStatCards = [
    { title: 'Total Jobs', value: stats.totalJobs, icon: Briefcase, color: 'text-blue-500 bg-blue-500/10' },
    { title: 'Active Jobs', value: stats.activeJobs, icon: Clock, color: 'text-orange-500 bg-orange-500/10' },
    { title: 'Applications', value: stats.totalApplications, icon: Users, color: 'text-teal-500 bg-teal-500/10' },
    { title: 'Pending', value: stats.pendingApplications, icon: TrendingUp, color: 'text-purple-500 bg-purple-500/10' },
  ];

  const workerStatCards = [
    { title: 'Applied Jobs', value: stats.totalApplications, icon: Briefcase, color: 'text-blue-500 bg-blue-500/10' },
    { title: 'Pending', value: stats.pendingApplications, icon: Clock, color: 'text-orange-500 bg-orange-500/10' },
    { title: 'Accepted', value: stats.acceptedApplications, icon: CheckCircle2, color: 'text-green-500 bg-green-500/10' },
    { title: 'Saved Jobs', value: stats.savedJobs, icon: Star, color: 'text-yellow-500 bg-yellow-500/10' },
  ];

  const displayStats = user?.role === 'VENDOR' ? vendorStatCards : workerStatCards;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="pt-6">
                <div className="h-4 w-20 bg-muted rounded mb-2" />
                <div className="h-8 w-12 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-2"
      >
        <h1 className="text-2xl md:text-3xl font-bold">
          Welcome back, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground">
          {user?.role === 'VENDOR'
            ? 'Manage your jobs and find skilled workers'
            : 'Find jobs and manage your applications'}
        </p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {displayStats.map((stat, i) => (
          <Card key={i} className="card-hover">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-sm text-muted-foreground">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {user?.role === 'VENDOR' ? (
                <>
                  <Link href="/dashboard/jobs/new">
                    <Button className="btn-hover">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Post New Job
                    </Button>
                  </Link>
                  <Link href="/dashboard/applications">
                    <Button variant="outline" className="btn-hover">
                      <Users className="w-4 h-4 mr-2" />
                      View Applications
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/dashboard/jobs">
                    <Button className="btn-hover">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Browse Jobs
                    </Button>
                  </Link>
                  <Link href="/dashboard/saved">
                    <Button variant="outline" className="btn-hover">
                      <Star className="w-4 h-4 mr-2" />
                      Saved Jobs
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Jobs / Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg">
              {user?.role === 'VENDOR' ? 'Recent Jobs' : 'Recent Applications'}
            </CardTitle>
            <Link href="/dashboard/jobs" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              {user?.role === 'VENDOR'
                ? 'Start by posting your first job to find workers'
                : 'Browse available jobs and start applying'}
              <div className="mt-4">
                <Link href={user?.role === 'VENDOR' ? '/dashboard/jobs/new' : '/dashboard/jobs'}>
                  <Button variant="outline" className="btn-hover">
                    {user?.role === 'VENDOR' ? 'Post a Job' : 'Find Jobs'}
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tips Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid md:grid-cols-2 gap-4"
      >
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-primary/20">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">
                  {user?.role === 'VENDOR'
                    ? 'Tip: Complete Your Profile'
                    : 'Tip: Keep Skills Updated'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {user?.role === 'VENDOR'
                    ? 'Add your company details to build trust with workers'
                    : 'Update your skills and experience to get more job offers'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-teal-500/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-blue-500/20">
                <Bell className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Enable Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Get instant alerts for new jobs, applications, and messages
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
