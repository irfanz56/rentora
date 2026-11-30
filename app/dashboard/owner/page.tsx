'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  PlusCircle,
  PauseCircle,
  PlayCircle,
  Trash2,
  ExternalLink,
  Camera,
  MessageSquare,
  Banknote,
  RotateCcw,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';
import { stripeService } from '@/lib/stripe';

export default function OwnerDashboardPage() {
  const {
    currentUser,
    listings,
    bookings,
    updateBookingStatus,
    updateListingStatus,
    deleteListing,
  } = useRentPulseStore();

  // Filter owner's listings
  const ownerListings = listings.filter((l) => l.ownerId === currentUser.id);
  const ownerListingIds = ownerListings.map((l) => l.id);

  // Filter bookings associated with owner's listings
  const incomingBookings = bookings.filter((b) => ownerListingIds.includes(b.listingId));
  const pendingRequests = incomingBookings.filter((b) => b.status === 'PENDING');
  const activeRentals = incomingBookings.filter(
    (b) => b.status === 'ACCEPTED' || b.status === 'ACTIVE'
  );
  const completedRentals = incomingBookings.filter((b) => b.status === 'COMPLETED');

  // Stats calculation
  const totalEarnings = completedRentals.reduce((sum, b) => sum + b.rentalFee, 0);

  // Handover state modals
  const [selectedBookingForReturn, setSelectedBookingForReturn] = useState<any>(null);
  const [returnNotes, setReturnNotes] = useState('Equipment returned in original pristine working order. Lens clean, no scratches.');
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const handleAcceptBooking = (bookingId: string) => {
    updateBookingStatus(bookingId, 'ACCEPTED');
    setActionSuccessMessage('Booking accepted! The renter has been notified to proceed with handover check-in.');
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleDeclineBooking = (bookingId: string) => {
    updateBookingStatus(bookingId, 'CANCELLED');
    setActionSuccessMessage('Booking declined. The pre-authorization hold on the renter’s card was released.');
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleConfirmReturnAndReleaseDeposit = async () => {
    if (!selectedBookingForReturn) return;

    await stripeService.releaseDepositHold(
      selectedBookingForReturn.stripeDepositHoldId || 'hold_auth_mock'
    );

    updateBookingStatus(selectedBookingForReturn.id, 'COMPLETED', {
      returnVerified: true,
      returnAt: new Date().toISOString(),
      returnNotes: returnNotes,
    });

    setActionSuccessMessage(
      `Return finalized! The ${formatCurrency(selectedBookingForReturn.depositAmount)} security deposit hold has been released, and your payout of ${formatCurrency(selectedBookingForReturn.rentalFee)} has been initiated via Stripe Connect.`
    );
    setSelectedBookingForReturn(null);
    setTimeout(() => setActionSuccessMessage(null), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-sky-100 text-sky-800">
              LENDER CONSOLE
            </span>
            <span className="text-xs text-slate-500">Managing gear as {currentUser.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Owner Dashboard & Fleet Management
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/listings/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-md shadow-sky-600/20 transition active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Add New Listing</span>
          </Link>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionSuccessMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-medium flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button
            onClick={() => setActionSuccessMessage(null)}
            className="text-emerald-700 hover:text-emerald-950 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Total Earnings
            </span>
            <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
              {formatCurrency(totalEarnings)}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium">90% Payout Rate</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Banknote className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Pending Requests
            </span>
            <span className="text-2xl font-extrabold text-amber-600 mt-1 block">
              {pendingRequests.length}
            </span>
            <span className="text-[11px] text-slate-500">Requires review &lt; 24h</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Active Rentals
            </span>
            <span className="text-2xl font-extrabold text-sky-600 mt-1 block">
              {activeRentals.length}
            </span>
            <span className="text-[11px] text-slate-500">Currently in the field</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Fleet Size
            </span>
            <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
              {ownerListings.length}
            </span>
            <span className="text-[11px] text-slate-500">
              {ownerListings.filter((l) => l.status === 'ACTIVE').length} Active listings
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Stripe Connect Onboarding & Status Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-indigo-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              STRIPE CONNECT EXPRESS
            </span>
            <span className="text-xs text-slate-400">Account: {currentUser.stripeAccountId || 'acct_express_connected'}</span>
          </div>
          <h3 className="text-base font-bold text-white">Direct Automated Bank Payouts Active</h3>
          <p className="text-xs text-slate-300 max-w-xl">
            Your rental earnings are automatically transferred to your bank account upon successful checkout.
            Security deposits are securely held via Stripe Pre-Authorization and never commingled.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Payouts Enabled
          </span>
        </div>
      </div>

      {/* Section 1: Incoming Rental Requests (24h Action Window) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Incoming Rental Requests ({pendingRequests.length})
            </h2>
            <p className="text-xs text-slate-500">
              Renters have already pre-authorized payment & deposit. Accept to lock in booking.
            </p>
          </div>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
            No incoming pending requests. Your listings are active and discoverable on the marketplace.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((booking) => {
              const item = listings.find((l) => l.id === booking.listingId);
              const renter = mockUsers.find((u) => u.id === booking.renterId);
              const itemImages = JSON.parse(item?.images || '[]');

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border-2 border-amber-200 p-5 shadow-sm hover:shadow-md transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={itemImages[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100'}
                      alt={item?.title}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                          PENDING ACCEPTANCE
                        </span>
                        <span className="text-xs text-slate-500">
                          {booking.durationDays} day{booking.durationDays > 1 ? 's' : ''} (
                          {new Date(booking.startDate).toLocaleDateString()} →{' '}
                          {new Date(booking.endDate).toLocaleDateString()})
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm">{item?.title}</h4>

                      {/* Renter Preview */}
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span>Requested by:</span>
                        <span className="font-semibold text-slate-900">{renter?.name}</span>
                        {renter?.identityVerified && (
                          <span className="inline-flex items-center gap-0.5 text-emerald-600 text-[10px] font-medium">
                            <ShieldCheck className="w-3 h-3" /> ID Verified
                          </span>
                        )}
                        <span>•</span>
                        <span className="text-slate-500">{renter?.rating} ★ ({renter?.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Decision Actions */}
                  <div className="flex items-center gap-4 self-end md:self-center">
                    <div className="text-right">
                      <span className="text-lg font-extrabold text-slate-900 block">
                        {formatCurrency(booking.rentalFee)}
                      </span>
                      <span className="text-[10px] text-sky-600 font-semibold block">
                        +{formatCurrency(booking.depositAmount)} Deposit Held
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAcceptBooking(booking.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition active:scale-95"
                      >
                        Accept Request
                      </button>
                      <button
                        onClick={() => handleDeclineBooking(booking.id)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 font-semibold text-xs transition"
                      >
                        Decline
                      </button>
                      <Link
                        href={`/messages?booking=${booking.id}`}
                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Active Rentals & Handover Management */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Active & Upcoming Rentals ({activeRentals.length})
          </h2>
          <p className="text-xs text-slate-500">
            Track gear currently out with renters. Confirm returns to release security deposit holds.
          </p>
        </div>

        {activeRentals.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
            No active gear out for rent right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRentals.map((booking) => {
              const item = listings.find((l) => l.id === booking.listingId);
              const renter = mockUsers.find((u) => u.id === booking.renterId);
              const itemImages = JSON.parse(item?.images || '[]');

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={itemImages[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100'}
                        alt={item?.title}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-100"
                      />
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                          {booking.status === 'ACCEPTED' ? 'ACCEPTED (PRE-HANDOVER)' : 'ACTIVE IN FIELD'}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm mt-0.5">{item?.title}</h4>
                      </div>
                    </div>

                    <Link
                      href={`/bookings/${booking.id}`}
                      className="text-xs font-semibold text-sky-600 hover:underline shrink-0"
                    >
                      Lifecycle Tracker →
                    </Link>
                  </div>

                  {/* Renter & Dates Info */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                    <div className="flex justify-between text-slate-600">
                      <span>Renter:</span>
                      <span className="font-semibold text-slate-900">{renter?.name} ({renter?.phone})</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Rental Dates:</span>
                      <span className="font-medium text-slate-900">
                        {new Date(booking.startDate).toLocaleDateString()} →{' '}
                        {new Date(booking.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Deposit Status:</span>
                      <span className="font-bold text-sky-700">
                        {formatCurrency(booking.depositAmount)} Pre-Auth Held on Card
                      </span>
                    </div>
                  </div>

                  {/* Return Verification Action */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => setSelectedBookingForReturn(booking)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Inspect Return & Release Deposit</span>
                    </button>

                    <Link
                      href={`/bookings/${booking.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Report Damage</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: My Equipment Fleet Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">My Listed Inventory</h2>
            <p className="text-xs text-slate-500">
              Manage your equipment, pause listings when in personal use, or update rates.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="divide-y divide-slate-100">
            {ownerListings.map((item) => {
              const images = JSON.parse(item.images || '[]');
              const isPaused = item.status === 'PAUSED';

              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={images[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100'}
                      alt={item.title}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            isPaused
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="text-xs text-slate-400">{item.category}</span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm mt-1">{item.title}</h4>

                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span>Rate: <strong className="text-slate-800">{formatCurrency(item.dailyRate)}/day</strong></span>
                        <span>•</span>
                        <span>Deposit: <strong className="text-sky-700">{formatCurrency(item.securityDeposit)}</strong></span>
                        <span>•</span>
                        <span>Location: {item.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() =>
                        updateListingStatus(item.id, isPaused ? 'ACTIVE' : 'PAUSED')
                      }
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        isPaused
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
                      }`}
                    >
                      {isPaused ? (
                        <>
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>

                    <Link
                      href={`/listings/${item.id}`}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
                      title="View Public Listing"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>

                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${item.title}?`)) {
                          deleteListing(item.id);
                        }
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 transition"
                      title="Delete Listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Return & Release Deposit Modal */}
      {selectedBookingForReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-slate-900 text-base">Check-Out & Deposit Settlement</h3>
              </div>
              <button
                onClick={() => setSelectedBookingForReturn(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Confirm that the renter returned the item in good condition. Confirming will immediately void the{' '}
              <strong>{formatCurrency(selectedBookingForReturn.depositAmount)}</strong> Stripe pre-authorization hold and trigger your rental payout of{' '}
              <strong>{formatCurrency(selectedBookingForReturn.rentalFee)}</strong>.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Owner Return Inspection Notes
              </label>
              <textarea
                rows={3}
                value={returnNotes}
                onChange={(e) => setReturnNotes(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div className="flex justify-between font-bold">
                <span>Renter Deposit Released:</span>
                <span>{formatCurrency(selectedBookingForReturn.depositAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-emerald-200">
                <span>Owner Payout Initiated:</span>
                <span>{formatCurrency(selectedBookingForReturn.rentalFee)}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleConfirmReturnAndReleaseDeposit}
                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
              >
                Confirm Return & Release Deposit
              </button>
              <button
                onClick={() => setSelectedBookingForReturn(null)}
                className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
