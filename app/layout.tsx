import './globals.css';
import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

export const metadata: Metadata = {
  title: 'NammaWorker - Find Skilled Workers in India',
  description: 'Connect with skilled construction workers, electricians, plumbers, and more across Tamil Nadu. Find jobs or hire workers easily.',
  keywords: ['jobs', 'workers', 'construction', 'Tamil Nadu', 'India', 'electrician', 'plumber', 'mason', 'carpenter'],
  authors: [{ name: 'NammaWorker' }],
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    title: 'NammaWorker - Find Skilled Workers in India',
    description: 'Connect with skilled construction workers across Tamil Nadu',
    siteName: 'NammaWorker',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NammaWorker - Find Skilled Workers in India',
    description: 'Connect with skilled construction workers across Tamil Nadu',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0d9488' },
    { media: '(prefers-color-scheme: dark)', color: '#14b8a6' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
