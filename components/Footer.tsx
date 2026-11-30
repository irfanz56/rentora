import Link from 'next/link';
import { Shield, Lock, Award, HeartHandshake } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-20">
      {/* Trust & Safety Highlights Banner */}
      <div className="border-b border-slate-800 bg-slate-950/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold">100% Deposit Protection</h4>
                <p className="text-xs text-slate-400">Pre-authorized card holds released immediately upon return</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold">Verified Member Badges</h4>
                <p className="text-xs text-slate-400">Government ID, email, and phone verified renters & owners</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold">Stripe Connect Payouts</h4>
                <p className="text-xs text-slate-400">Direct automated bank deposits to owners with full compliance</p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold">Photo Check-in Handover</h4>
                <p className="text-xs text-slate-400">Timestamped condition inspection protects both parties</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Marketplace</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/" className="hover:text-white transition">Photography & Video</Link></li>
              <li><Link href="/" className="hover:text-white transition">Power Tools</Link></li>
              <li><Link href="/" className="hover:text-white transition">Camping & Outdoors</Link></li>
              <li><Link href="/" className="hover:text-white transition">Drones & Tech</Link></li>
              <li><Link href="/" className="hover:text-white transition">Party Supplies</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Lenders (Owners)</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/listings/new" className="hover:text-white transition">List an Item</Link></li>
              <li><Link href="/dashboard/owner" className="hover:text-white transition">Owner Dashboard</Link></li>
              <li><Link href="/dashboard/owner" className="hover:text-white transition">Stripe Connect Setup</Link></li>
              <li><Link href="/dashboard/owner" className="hover:text-white transition">Deposit Guarantee Policy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Renters</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/" className="hover:text-white transition">Discover Equipment</Link></li>
              <li><Link href="/dashboard/renter" className="hover:text-white transition">My Active Rentals</Link></li>
              <li><Link href="/messages" className="hover:text-white transition">Direct Messaging</Link></li>
              <li><Link href="/dashboard/renter" className="hover:text-white transition">Verification Badges</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm mb-4">Trust & Governance</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/admin/disputes" className="hover:text-white transition">Admin Dispute Portal</Link></li>
              <li><span className="text-slate-400">Security Deposit Terms</span></li>
              <li><span className="text-slate-400">Rental Agreement</span></li>
              <li><span className="text-slate-400">Privacy Policy</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Rentora Inc. Full-stack P2P equipment rental marketplace.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Powered by Next.js 14, Prisma, Tailwind CSS & Stripe Connect</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
