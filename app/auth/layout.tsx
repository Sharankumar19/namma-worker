'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Building2, User, Briefcase } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary via-primary/80 to-accent relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/50 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <Link href="/" className="flex items-center gap-3">
            <Building2 className="w-10 h-10" />
            <span className="text-2xl font-bold">NammaWorker</span>
          </Link>

          <div className="space-y-8">
            <h1 className="text-4xl font-bold leading-tight">
              Find Your Next<br />
              <span className="text-accent">Construction Job</span>
            </h1>

            <p className="text-lg opacity-90 max-w-md">
              Connect with contractors and skilled workers across Tamil Nadu.
              Find daily wage jobs or hire workers for your projects.
            </p>

            <div className="flex gap-8">
              <div>
                <div className="text-3xl font-bold">15K+</div>
                <div className="text-sm opacity-80">Workers</div>
              </div>
              <div>
                <div className="text-3xl font-bold">5K+</div>
                <div className="text-sm opacity-80">Jobs Posted</div>
              </div>
              <div>
                <div className="text-3xl font-bold">50+</div>
                <div className="text-sm opacity-80">Cities</div>
              </div>
            </div>
          </div>

          <div className="flex gap-6">
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4" />
              <span>Workers</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-4 h-4" />
              <span>Contractors</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <Building2 className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold gradient-text">NammaWorker</span>
            </Link>
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
}
