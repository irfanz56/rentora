'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  ShieldCheck,
  Search,
  PlusCircle,
  MessageSquare,
  Sparkles,
  UserCheck,
  Package,
  Layers,
  ChevronDown,
  Scale,
  RotateCcw,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser, switchUser, resetToSampleData } = useRentPulseStore();
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top Test Banner: Instant Role Switcher */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white text-xs px-4 py-1.5 flex flex-wrap items-center justify-between border-b border-indigo-900/50">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Interactive Prototype
          </span>
          <span className="hidden sm:inline text-slate-300">
            P2P Rental Marketplace with Stripe Holds & Lifecycle Handover
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Current Role Context:</span>
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white font-medium transition text-xs border border-white/15"
            >
              <UserCheck className="w-3.5 h-3.5 text-sky-400" />
              <span>{currentUser.name}</span>
              <span className="text-slate-400">({currentUser.role})</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-1.5 w-64 bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 z-50 space-y-1">
                <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Switch Active Persona
                </div>
                {mockUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => {
                      switchUser(user);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-md text-xs flex items-center gap-2.5 transition ${
                      currentUser.id === user.id
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-slate-600"
                    />
                    <div className="flex-1 truncate">
                      <div className="flex items-center gap-1">
                        <span className="truncate">{user.name}</span>
                        {user.identityVerified && (
                          <ShieldCheck className="w-3 h-3 text-emerald-400 inline shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">Role: {user.role}</div>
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

          {/* Center Links */}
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
                Disputes & Admin
              </span>
            </Link>
          </nav>

          {/* Right Action: Create Listing & Profile */}
          <div className="flex items-center gap-3">
            <Link
              href="/listings/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium shadow-sm shadow-sky-600/30 transition active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List Your Gear</span>
            </Link>

            {/* Profile Avatar Badge */}
            <div className="relative group">
              <button className="flex items-center gap-2 p-1 rounded-full border border-slate-200 hover:border-slate-300 transition">
                <img
                  src={
                    currentUser.avatar ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'
                  }
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
