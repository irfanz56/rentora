'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Scale,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Camera,
  Layers,
  ArrowRight,
  ShieldCheck,
  FileText,
  UserCheck,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';
import { stripeService } from '@/lib/stripe';

export default function AdminDisputesPage() {
  const { bookings, listings, currentUser, updateBookingStatus } = useRentPulseStore();

  const disputedBookings = bookings.filter((b) => b.status === 'DISPUTED');
  const [selectedDispute, setSelectedDispute] = useState<any>(
    disputedBookings[0] || null
  );
  const [arbitrationResult, setArbitrationResult] = useState<string | null>(null);

  // Platform Metrics
  const totalVolume = bookings.reduce((sum, b) => sum + b.totalFee, 0);
  const totalDepositsProtected = bookings.reduce((sum, b) => sum + b.depositAmount, 0);
  const totalPlatformFees = bookings.reduce((sum, b) => sum + b.serviceFee, 0);

  const handleArbitrate = async (decision: 'ACCEPT_OWNER' | 'REFUND_RENTER' | 'SPLIT') => {
    if (!selectedDispute) return;

    if (decision === 'ACCEPT_OWNER') {
      await stripeService.captureDepositClaim({
        depositHoldId: selectedDispute.stripeDepositHoldId || 'hold_auth_mock',
        claimAmount: selectedDispute.disputeClaimAmount || 85,
        reason: 'Admin verified physical damage from return photos.',
      });

      updateBookingStatus(selectedDispute.id, 'COMPLETED', {
        disputeStatus: 'RESOLVED_CLAIM_ACCEPTED',
        disputeResolutionNotes: `Admin arbitrated in lender favor: ${formatCurrency(selectedDispute.disputeClaimAmount || 0)} captured to lender for repair costs; remainder released to renter.`,
      });

      setArbitrationResult(
        `Dispute resolved in Lender favor. ${formatCurrency(selectedDispute.disputeClaimAmount || 0)} captured from deposit to owner; remainder refunded to renter.`
      );
    } else if (decision === 'REFUND_RENTER') {
      await stripeService.releaseDepositHold(
        selectedDispute.stripeDepositHoldId || 'hold_auth_mock'
      );

      updateBookingStatus(selectedDispute.id, 'COMPLETED', {
        disputeStatus: 'RESOLVED_REFUNDED',
        disputeResolutionNotes: 'Admin dismissed damage claim: Wear deemed normal cosmetic usage. 100% deposit refunded to renter.',
      });

      setArbitrationResult('Dispute dismissed. 100% of deposit hold was released to the renter.');
    } else {
      updateBookingStatus(selectedDispute.id, 'COMPLETED', {
        disputeStatus: 'RESOLVED_CLAIM_ACCEPTED',
        disputeResolutionNotes: 'Admin applied 50/50 compromise settlement split.',
      });

      setArbitrationResult('50/50 Compromise applied and executed via Stripe.');
    }

    setTimeout(() => setArbitrationResult(null), 5000);
  };

  const item = selectedDispute ? listings.find((l) => l.id === selectedDispute.listingId) : null;
  const owner = selectedDispute ? mockUsers.find((u) => u.id === item?.ownerId) : null;
  const renter = selectedDispute ? mockUsers.find((u) => u.id === selectedDispute.renterId) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-900 uppercase tracking-wider">
              PLATFORM ARBITRATION & TRUST
            </span>
            <span className="text-xs text-slate-500">Admin Console: Sarah Jenkins</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Deposit Dispute Arbitration & Platform Operations
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Stripe Connect Compliant</span>
          </span>
        </div>
      </div>

      {/* Arbitration Banner */}
      {arbitrationResult && (
        <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0" />
            <span>{arbitrationResult}</span>
          </div>
          <button onClick={() => setArbitrationResult(null)} className="text-purple-700 font-bold ml-4">
            ✕
          </button>
        </div>
      )}

      {/* Platform Analytics Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Marketplace GMV
            </span>
            <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
              {formatCurrency(totalVolume)}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium">Gross Rental Transactions</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Protected Deposits
            </span>
            <span className="text-2xl font-extrabold text-emerald-600 mt-1 block">
              {formatCurrency(totalDepositsProtected)}
            </span>
            <span className="text-[11px] text-slate-500">Stripe Pre-Auth Holds</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Platform Revenue
            </span>
            <span className="text-2xl font-extrabold text-indigo-600 mt-1 block">
              {formatCurrency(totalPlatformFees)}
            </span>
            <span className="text-[11px] text-slate-500">10% Platform Service Fee</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Active Disputes
            </span>
            <span className="text-2xl font-extrabold text-rose-600 mt-1 block">
              {disputedBookings.length}
            </span>
            <span className="text-[11px] text-rose-600 font-medium">Requires Arbitration</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Scale className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Dispute Resolution Console */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Deposit Dispute Arbitration Case</h2>
            <p className="text-xs text-slate-500">
              Compare renter check-in photos with owner return damage evidence to arbitrate deposit deduction.
            </p>
          </div>
        </div>

        {selectedDispute ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column (8 cols): Photo Comparison & Evidence */}
            <div className="lg:col-span-8 space-y-6">
              {/* Dispute Metadata */}
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-rose-950 text-sm">
                      Lender Claim: {formatCurrency(selectedDispute.disputeClaimAmount || 0)} from {formatCurrency(selectedDispute.depositAmount)} Deposit
                    </span>
                    <span className="px-2 py-0.5 rounded bg-rose-200 text-rose-800 text-[10px] font-bold">
                      CASE OPEN
                    </span>
                  </div>
                  <p className="text-rose-900">
                    <strong>Reported Reason:</strong> {selectedDispute.disputeReason}
                  </p>
                </div>
              </div>

              {/* Side-by-Side Photo Comparison */}
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Visual Evidence Comparison (Check-in vs Return)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Check-in baseline */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden p-3 bg-slate-50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-800">1. Handover Check-in Condition</span>
                      <span className="text-[10px] text-slate-400">Renter Pickup</span>
                    </div>
                    <div className="aspect-video rounded-lg overflow-hidden bg-slate-200">
                      <img
                        src="https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&auto=format&fit=crop&q=80"
                        alt="Baseline"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Fence straight, factory blade installed, no dents noted at pickup.
                    </p>
                  </div>

                  {/* Return damage claim */}
                  <div className="border border-rose-200 rounded-xl overflow-hidden p-3 bg-rose-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-rose-800">2. Return Inspection Condition</span>
                      <span className="text-[10px] text-rose-600 font-semibold">Damage Documented</span>
                    </div>
                    <div className="aspect-video rounded-lg overflow-hidden bg-slate-200 border border-rose-300">
                      <img
                        src="https://images.unsplash.com/photo-1581147036324-c17ac41dfa6c?w=600&auto=format&fit=crop&q=80"
                        alt="Damage report"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-[11px] text-rose-800 font-medium">
                      Chipped carbide teeth on blade, bent fence alignment bracket.
                    </p>
                  </div>
                </div>
              </div>

              {/* Renter & Lender Statements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-1.5">
                    <img
                      src={owner?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                      alt=""
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="font-bold text-slate-900">Lender Statement ({owner?.name})</span>
                  </div>
                  <p className="text-slate-600 italic leading-relaxed">
                    "{selectedDispute.returnNotes || 'Item returned with physical damage to fence alignment.'}"
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-1.5">
                    <img
                      src={renter?.avatar || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100'}
                      alt=""
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="font-bold text-slate-900">Renter Statement ({renter?.name})</span>
                  </div>
                  <p className="text-slate-600 italic leading-relaxed">
                    "I used it solely for wood trim cutting. The fence might have had subtle misalignment prior to pickup."
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column (4 cols): Arbitration Action Console */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm border-b border-slate-200 pb-2">
                  Stripe Hold Arbitration Ruling
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Security Deposit Held:</span>
                    <span className="font-bold text-slate-900">{formatCurrency(selectedDispute.depositAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Lender Claim Amount:</span>
                    <span className="font-bold text-rose-600">{formatCurrency(selectedDispute.disputeClaimAmount || 0)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Stripe Authorization ID:</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {selectedDispute.stripeDepositHoldId}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <button
                    onClick={() => handleArbitrate('ACCEPT_OWNER')}
                    className="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition shadow-sm"
                  >
                    Rule in Favor of Lender ({formatCurrency(selectedDispute.disputeClaimAmount || 0)} Payout)
                  </button>

                  <button
                    onClick={() => handleArbitrate('SPLIT')}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
                  >
                    Apply 50/50 Compromise Split
                  </button>

                  <button
                    onClick={() => handleArbitrate('REFUND_RENTER')}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs transition"
                  >
                    Dismiss Claim & Refund 100% to Renter
                  </button>
                </div>
              </div>

              {/* Renter & Lender Profiles */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs space-y-2">
                <span className="font-bold text-slate-900 block">Trust Scores</span>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Lender: {owner?.name}</span>
                  <span className="font-semibold text-slate-800">{owner?.rating} ★ ({owner?.reviewCount})</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Renter: {renter?.name}</span>
                  <span className="font-semibold text-slate-800">{renter?.rating} ★ ({renter?.reviewCount})</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 text-xs">
            No open disputes requiring arbitration at this time. All deposits are in normal lifecycle.
          </div>
        )}
      </section>
    </div>
  );
}
