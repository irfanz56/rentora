'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ShieldCheck,
  PlusCircle,
  MessageSquare,
  Sparkles,
  UserCheck,
  ChevronDown,
  Scale,
  RotateCcw,
  LogIn,
  LogOut,
  UserPlus,
  Briefcase,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { useAuth } from '@/lib/auth/AuthContext';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, switchUser, resetToSampleData } = useRentPulseStore();
  const { user, profile, role, isAuthenticated, signOut, isConfigured } = useAuth();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active user display info
  const displayName = profile?.fullName || user?.user_metadata?.full_name || currentUser.name;
  const displayEmail = user?.email || currentUser.email;
  const displayRole = role || currentUser.role;
  const displayAvatar =
    profile?.avatarUrl ||
    user?.user_metadata?.avatar_url ||
    currentUser.avatar ||
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100';

  const handleSignOut = async () => {
    setShowUserDropdown(false);
    await signOut();
    router.push('/auth/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top Test Banner: Instant Role Switcher */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white text-xs px-4 py-1.5 flex flex-wrap items-center justify-between border-b border-indigo-900/50">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            {isConfigured ? 'Supabase Auth Active' : 'Interactive Prototype'}
          </span>
          <span className="hidden sm:inline text-slate-300">
            Rentora P2P Equipment Marketplace &bull; Production Auth &amp; RLS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 hidden xs:inline">Test Persona:</span>
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white font-medium transition text-xs border border-white/15"
            >
              <UserCheck className="w-3.5 h-3.5 text-sky-400" />
              <span className="max-w-[120px] truncate">{displayName}</span>
              <span className="text-slate-400">({displayRole})</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-1.5 w-64 bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 z-50 space-y-1">
                <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Switch Active Persona
                </div>
                {mockUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      switchUser(u);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-md text-xs flex items-center gap-2.5 transition ${
                      currentUser.id === u.id
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <img
                      src={u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={u.name}
                      className="w-7 h-7 rounded-full object-cover border border-slate-600"
                    />
                    <div className="flex-1 truncate">
                      <div className="flex items-center gap-1">
                        <span className="truncate">{u.name}</span>
                        {u.identityVerified && (
                          <ShieldCheck className="w-3 h-3 text-emerald-400 inline shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">Role: {u.role}</div>
                    </div>
                  </button>
                ))}

                <div className="pt-1.5 border-t border-slate-800">
                  <button
                    onClick={() => {
                      resetToSampleData();
                      setShowRoleMenu(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-[11px] text-amber-400 hover:bg-amber-500/10 rounded flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset Data to Initial State
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-sky-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                Rentora
              </span>
              <span className="block text-[10px] font-medium text-sky-600 tracking-wider uppercase">
                P2P Gear Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <Link
              href="/"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                pathname === '/'
                  ? 'text-sky-600 bg-sky-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Explore Gear
            </Link>
            <Link
              href="/dashboard/renter"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                pathname.startsWith('/dashboard/renter')
                  ? 'text-sky-600 bg-sky-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              My Rentals
            </Link>
            <Link
              href="/dashboard/owner"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                pathname.startsWith('/dashboard/owner')
                  ? 'text-sky-600 bg-sky-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Owner Portal
            </Link>
            <Link
              href="/messages"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition relative ${
                pathname.startsWith('/messages')
                  ? 'text-sky-600 bg-sky-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                Messages
              </span>
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
            </Link>
            <Link
              href="/admin/disputes"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                pathname.startsWith('/admin')
                  ? 'text-purple-600 bg-purple-50 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-purple-600" />
                Disputes &amp; Admin
              </span>
            </Link>
          </nav>

          {/* Right Action: Auth & Listing */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/listings/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-medium shadow-sm shadow-sky-600/30 transition active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">List Your Gear</span>
              <span className="sm:hidden">List</span>
            </Link>

            {/* Auth Buttons or User Dropdown */}
            {isAuthenticated || !isConfigured ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition shadow-sm"
                  aria-label="User menu"
                >
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-7 h-7 rounded-full object-cover border border-slate-200"
                  />
                  <span className="hidden lg:inline text-xs font-medium text-slate-700 max-w-[100px] truncate">
                    {displayName.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{displayName}</p>
                      <p className="text-xs text-slate-500 truncate">{displayEmail}</p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
                            displayRole === 'OWNER'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-sky-100 text-sky-800 border border-sky-200'
                          }`}
                        >
                          {displayRole === 'OWNER' ? 'Equipment Owner' : 'Renter'}
                        </span>
                        {profile?.emailVerified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-600 font-medium">
                            <ShieldCheck className="w-3 h-3" /> Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="py-1 text-xs">
                      <Link
                        href="/dashboard/renter"
                        onClick={() => setShowUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 transition"
                      >
                        <Layers className="w-4 h-4 text-slate-400" />
                        <span>Renter Dashboard</span>
                      </Link>
                      <Link
                        href="/dashboard/owner"
                        onClick={() => setShowUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 transition"
                      >
                        <Briefcase className="w-4 h-4 text-slate-400" />
                        <span>Owner Portal</span>
                      </Link>
                      <Link
                        href="/listings/new"
                        onClick={() => setShowUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 transition"
                      >
                        <PlusCircle className="w-4 h-4 text-slate-400" />
                        <span>Add New Listing</span>
                      </Link>
                      <Link
                        href="/messages"
                        onClick={() => setShowUserDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 transition"
                      >
                        <MessageSquare className="w-4 h-4 text-slate-400" />
                        <span>In-App Messages</span>
                      </Link>
                    </div>

                    <div className="pt-1 mt-1 border-t border-slate-100">
                      {isConfigured && user ? (
                        <button
                          onClick={handleSignOut}
                          className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition font-medium"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      ) : (
                        <div className="px-4 py-2 text-[11px] text-slate-500 flex flex-col gap-1.5">
                          <Link
                            href="/auth/login"
                            onClick={() => setShowUserDropdown(false)}
                            className="text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1.5"
                          >
                            <LogIn className="w-3.5 h-3.5" /> Sign in with Supabase
                          </Link>
                          <Link
                            href="/auth/register"
                            onClick={() => setShowUserDropdown(false)}
                            className="text-slate-600 hover:text-slate-800 flex items-center gap-1.5"
                          >
                            <UserPlus className="w-3.5 h-3.5" /> Register new account
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-slate-700 hover:text-sky-600 font-medium text-xs sm:text-sm hover:bg-slate-50 transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/auth/register"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs sm:text-sm transition shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span className="hidden sm:inline">Register</span>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 py-3 space-y-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Explore Gear
            </Link>
            <Link
              href="/dashboard/renter"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              My Rentals (Renter Dashboard)
            </Link>
            <Link
              href="/dashboard/owner"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Owner Portal (Gear &amp; Earnings)
            </Link>
            <Link
              href="/messages"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              In-App Messages
            </Link>
            <Link
              href="/admin/disputes"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-purple-700 hover:bg-purple-50"
            >
              Disputes &amp; Arbitration
            </Link>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-around">
              <Link
                href="/auth/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-semibold text-sky-600 px-3 py-1.5"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-semibold text-slate-800 px-3 py-1.5"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
