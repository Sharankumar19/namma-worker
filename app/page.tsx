'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import {
  Building2, Users, Briefcase, Shield, MapPin, Phone,
  ArrowRight, CheckCircle2, Star, Clock, IndianRupee,
  Hammer, Zap, Droplets, Paintbrush, Wrench, Truck,
  Sparkles, User, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  {
    icon: Users,
    title: 'Find Skilled Workers',
    description: 'Access to 1000+ verified construction workers across Tamil Nadu',
    color: 'text-teal-500',
  },
  {
    icon: Briefcase,
    title: 'Post Jobs Instantly',
    description: 'Post your requirements and get responses within hours',
    color: 'text-blue-500',
  },
  {
    icon: Shield,
    title: 'Verified Profiles',
    description: 'All workers are verified with government ID proof',
    color: 'text-green-500',
  },
  {
    icon: IndianRupee,
    title: 'Fair Pricing',
    description: 'Competitive daily wages starting from Rs. 700/day',
    color: 'text-orange-500',
  },
];

const categories = [
  { icon: Building2, name: 'Building Helper', tamil: 'கட்டிட உதவியாளர்', salary: 'Rs. 800-1000/day' },
  { icon: Hammer, name: 'Mason', tamil: 'கொத்தனார்', salary: 'Rs. 1200-1500/day' },
  { icon: Zap, name: 'Electrician', tamil: 'மின்சாரணர்', salary: 'Rs. 1500-2000/day' },
  { icon: Droplets, name: 'Plumber', tamil: 'குழாய் வேலை', salary: 'Rs. 1300-1800/day' },
  { icon: Paintbrush, name: 'Painter', tamil: 'ஓவியர்', salary: 'Rs. 1200-1600/day' },
  { icon: Wrench, name: 'Carpenter', tamil: 'தச்சர்', salary: 'Rs. 1400-1800/day' },
];

const stats = [
  { value: '15,000+', label: 'Workers' },
  { value: '5,000+', label: 'Jobs Posted' },
  { value: '50+', label: 'Cities' },
  { value: '98%', label: 'Satisfaction' },
];

export default function HomePage() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Building2 className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold gradient-text">NammaWorker</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition">
              Features
            </Link>
            <Link href="#categories" className="text-muted-foreground hover:text-foreground transition">
              Categories
            </Link>
            <Link href="#how-it-works" className="text-muted-foreground hover:text-foreground transition">
              How it Works
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Login
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm" className="btn-hover">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />

        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                Trusted by 15,000+ workers across Tamil Nadu
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6"
            >
              Find Skilled Workers for{' '}
              <span className="gradient-text">Your Projects</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
            >
              <span className="font-tamil">திறமையான தொழிலாளர்களை கண்டறியுங்கள்</span>
              <br />
              Connect with verified construction workers across Tamil Nadu for your building projects
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/auth/register?role=VENDOR">
                <Button size="lg" className="btn-hover gap-2 px-8">
                  I&apos;m a Contractor
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/auth/register?role=WORKER">
                <Button size="lg" variant="outline" className="btn-hover gap-2 px-8">
                  I&apos;m a Worker
                  <User className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
          >
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose NammaWorker?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built specifically for the Indian construction industry, NammaWorker bridges
              the gap between contractors and skilled workers
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="card-hover h-full glass">
                  <CardContent className="pt-6">
                    <div className={`w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 ${feature.color}`}>
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Popular Worker Categories
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Find workers for all your construction needs - from building helpers to specialized craftsmen
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-5xl mx-auto">
            {categories.map((cat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/jobs?category=${cat.name.toUpperCase().replace(' ', '_')}`}>
                  <Card className="card-hover text-center p-4 cursor-pointer group">
                    <cat.icon className="w-8 h-8 mx-auto mb-3 text-primary group-hover:scale-110 transition" />
                    <h3 className="font-medium text-sm mb-1">{cat.name}</h3>
                    <p className="text-xs text-muted-foreground/70 font-tamil">{cat.tamil}</p>
                    <p className="text-xs text-primary mt-1">{cat.salary}</p>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How NammaWorker Works
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            {/* For Contractors */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h3 className="text-xl font-semibold mb-6 text-primary">For Contractors</h3>
              <div className="space-y-4">
                {[
                  { step: '01', title: 'Register Your Account', desc: 'Create your vendor profile in minutes' },
                  { step: '02', title: 'Post Job Requirements', desc: 'Add job details, location, and salary' },
                  { step: '03', title: 'Review Applications', desc: 'Check worker profiles and ratings' },
                  { step: '04', title: 'Hire & Get Started', desc: 'Accept applications and begin work' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-medium">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* For Workers */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h3 className="text-xl font-semibold mb-6 text-accent">For Workers</h3>
              <div className="space-y-4">
                {[
                  { step: '01', title: 'Create Your Profile', desc: 'Add your skills and experience' },
                  { step: '02', title: 'Browse Available Jobs', desc: 'Find jobs near your location' },
                  { step: '03', title: 'Apply to Jobs', desc: 'Submit applications with one click' },
                  { step: '04', title: 'Start Working', desc: 'Get accepted and start earning' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent font-semibold shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-medium">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center glass rounded-2xl p-8 md:p-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join thousands of contractors and workers who trust NammaWorker
              for their construction needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button size="lg" className="btn-hover gap-2 px-8">
                  Create Free Account
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-primary" />
              <span className="font-bold">NammaWorker</span>
            </div>

            <div className="flex gap-8 text-sm text-muted-foreground">
              <Link href="/jobs" className="hover:text-foreground transition">Find Jobs</Link>
              <Link href="/about" className="hover:text-foreground transition">About</Link>
              <Link href="/contact" className="hover:text-foreground transition">Contact</Link>
              <Link href="/privacy" className="hover:text-foreground transition">Privacy</Link>
            </div>

            <div className="text-sm text-muted-foreground">
              &copy; 2024 NammaWorker. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
