import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth/provider';

export const metadata: Metadata = {
  title: 'Beula Audio Admin',
  description:
    'Internal enterprise control system for Beula Audio stage sound, concert production, and rental operations in Tamil Nadu, India.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#050608] text-slate-100 antialiased min-h-screen">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
