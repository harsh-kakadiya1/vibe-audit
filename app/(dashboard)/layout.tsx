import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import DashboardSidebar from '../../components/layout/DashboardSidebar';
import DashboardHeader from '../../components/layout/DashboardHeader';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentUser();

  if (!profile) {
    redirect('/login');
  }


  return (
    <div className="min-h-screen flex bg-[#0c0c0b] text-foreground relative">
      {/* Ambient background glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,99,8,0.05),transparent_50%)]" />
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] bg-gradient-to-tr from-primary/4 to-transparent rounded-full filter blur-[140px] opacity-60" />
        <div className="absolute bottom-[10%] right-[5%] w-[600px] h-[600px] bg-gradient-to-bl from-[#ff6308]/4 to-transparent rounded-full filter blur-[160px] opacity-50" />
      </div>

      {/* Sidebar */}
      <div className="relative z-10 flex-shrink-0">
        <DashboardSidebar
          userEmail={profile.email}
          userPlan={profile.plan || 'free'}
          isAdmin={profile.is_admin || false}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto relative z-10 flex flex-col">
        <DashboardHeader />
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
