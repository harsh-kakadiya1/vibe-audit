import React from 'react';
import Link from 'next/link';
import { createClient } from '../../lib/supabase/server';
import { LayoutDashboard, Settings, LogOut, User, Swords } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getProfileById, createProfile } from '../../lib/db/service';
import Logo from '../../components/brand/Logo';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch or dynamically self-heal/create profile in Neon
  let profile = await getProfileById(user.id);
  if (!profile) {
    try {
      profile = await createProfile(user.id, user.email!);
    } catch (err) {
      console.error('Failed to create profile dynamically in Neon:', err);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0c0c0b] text-foreground relative">
      {/* Premium Background Grid & Ambient Cyberpunk Glows - Wrapped to protect sticky positioning */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.07),transparent_50%)]" />
        <div className="absolute top-[20%] left-[-15%] w-[600px] h-[600px] bg-gradient-to-tr from-primary/5 via-violet-500/3 to-transparent rounded-full filter blur-[120px] opacity-70 animate-grid-pulse" />
        <div className="absolute bottom-[10%] right-[-15%] w-[700px] h-[700px] bg-gradient-to-bl from-horizon-amber/5 via-rose-500/2 to-transparent rounded-full filter blur-[145px] opacity-60" />
      </div>

      {/* Dashboard Top Navbar */}
      <header className="border-b border-gray-850 bg-black/45 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard">
              <Logo size={30} />
            </Link>
 
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link
                href="/dashboard"
                className="text-gray-300 hover:text-white flex items-center gap-1.5 transition"
              >
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <Link
                href="/compare"
                className="text-gray-300 hover:text-white flex items-center gap-1.5 transition"
              >
                <Swords className="h-4 w-4" /> Compare
              </Link>
              {profile?.is_admin && (
                <Link
                  href="/admin"
                  className="text-gray-300 hover:text-white flex items-center gap-1.5 transition"
                >
                  <User className="h-4 w-4" /> Admin
                </Link>
              )}
              <Link
                href="/settings"
                className="text-gray-300 hover:text-white flex items-center gap-1.5 transition"
              >
                <Settings className="h-4 w-4" /> Settings
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {profile && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border border-primary/30 bg-primary/10 text-primary">
                {profile.plan} Plan
              </span>
            )}

            <div className="flex items-center gap-3 border-l border-gray-805 pl-4">
              <span className="text-xs text-gray-400 hidden sm:inline truncate max-w-[120px]">
                {user.email}
              </span>
              
              <Link
                href="/settings"
                className="h-8 w-8 rounded-full bg-gray-900 border border-gray-805 flex items-center justify-center text-gray-300 hover:text-white transition"
              >
                <User className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col relative z-10">
        {children}
      </main>
    </div>
  );
}
