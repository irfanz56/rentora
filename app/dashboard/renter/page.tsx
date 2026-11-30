'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Package,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Clock,
  RotateCcw,
  Star,
  ExternalLink,
  MessageSquare,
  Camera,
  AlertCircle,
  ArrowRight,
  Upload,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';

export default function RenterDashboardPage() {
  const { currentUser, listings, bookings, updateBookingStatus, addReview } =
    useRentPulseStore();

  // Filter bookings where current user is renter
  const myBookings = bookings.filter((b) => b.renterId === currentUser.id);

  const activeOrAccepted = myBookings.filter(
    (b) => b.status === 'ACCEPTED' || b.status === 'ACTIVE'
  );
  const pendingBookings = myBookings.filter((b) => b.status === 'PENDING');
  const pastBookings = myBookings.filter(
    (b) => b.status === 'COMPLETED' || b.status === 'CANCELLED' || b.status === 'DISPUTED'
  );

  // Total security deposit currently held on card
  const totalHeldDeposit = activeOrAccepted.reduce((sum, b) => sum + b.depositAmount, 0);

  // Check-in modal state
  const [checkInModalBooking, setCheckInModalBooking] = useState<any>(null);
  const [checkInNotes, setCheckInNotes] = useState('Inspected equipment with lender at pickup. No pre-existing damage, battery at 100%, serial number matched.');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=500&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=500&auto=format&fit=crop&q=80',
  ]);

  // Review modal state
  const [reviewModalBooking, setReviewModalBooking] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('Outstanding gear and super helpful lender! Everything worked flawlessly on our production.');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const handleConfirmCheckIn = () => {
    if (!checkInModalBooking) return;

    updateBookingStatus(checkInModalBooking.id, 'ACTIVE', {
      checkInVerified: true,
      checkInAt: new Date().toISOString(),
      checkInNotes: checkInNotes,
      checkInPhotos: JSON.stringify(uploadedPhotos),
    });

    setCheckInModalBooking(null);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModalBooking) return;

    const listing = listings.find((l) => l.id === reviewModalBooking.listingId);

    addReview({
      bookingId: reviewModalBooking.id,
      authorId: currentUser.id,
      targetUserId: listing?.ownerId || 'user_alex',
      rating: reviewRating,
      comment: reviewComment,
      roleContext: 'AS_RENTER',
    });

    setReviewSuccess(true);
    setTimeout(() => {
      setReviewSuccess(false);
      setReviewModalBooking(null);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800">
              RENTER PORTAL
            </span>
            <span className="text-xs text-slate-500">Renting as {currentUser.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Rentals & Handover Check-ins
          </h1>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow transition active:scale-95"
        >
          <span>Browse Available Gear</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Active In Field
            </span>
            <span className="text-2xl font-extrabold text-sky-600 mt-1 block">
              {activeOrAccepted.length}
            </span>
            <span className="text-[11px] text-slate-500">Equipment in your care</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Active Deposit Holds
            </span>
            <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
              {formatCurrency(totalHeldDeposit)}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium">Released after return inspection</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Renter Reputation
            </span>
            <span className="text-2xl font-extrabold text-amber-500 mt-1 block">
              {currentUser.rating.toFixed(1)} ★
            </span>
            <span className="text-[11px] text-slate-500">{currentUser.reviewCount} peer ratings</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Section 1: Active Rentals Requiring Check-in or Return */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Current Rentals ({activeOrAccepted.length})
            </h2>
            <p className="text-xs text-slate-500">
              Upload handover condition photos at pickup to verify initial state and safeguard your deposit.
            </p>
          </div>
        </div>

        {activeOrAccepted.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
            You do not currently have any active equipment rentals.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeOrAccepted.map((booking) => {
              const item = listings.find((l) => l.id === booking.listingId);
              const owner = mockUsers.find((u) => u.id === item?.ownerId);
              const images = JSON.parse(item?.images || '[]');
              const isAccepted = booking.status === 'ACCEPTED';
              const isActive = booking.status === 'ACTIVE';

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border-2 border-sky-100 p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={images[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100'}
                        alt={item?.title}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-100 shrink-0"
                      />
                      <div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isAccepted
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isAccepted ? 'READY FOR PICKUP / HANDOVER' : 'ACTIVE RENTAL'}
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm mt-0.5">{item?.title}</h3>
                      </div>
                    </div>

                    <Link
                      href={`/bookings/${booking.id}`}
                      className="text-xs font-semibold text-sky-600 hover:underline shrink-0"
                    >
                      Lifecycle Tracker →
                    </Link>
                  </div>

                  {/* Dates & Pickup Location */}
                  <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1.5 border border-slate-100">
                    <div className="flex justify-between text-slate-600">
                      <span>Owner / Lender:</span>
                      <span className="font-semibold text-slate-900">{owner?.name} ({owner?.phone})</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Pickup / Return Address:</span>
                      <span className="font-medium text-slate-900">{item?.location}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Rental Window:</span>
                      <span className="font-medium text-slate-900">
                        {new Date(booking.startDate).toLocaleDateString()} →{' '}
                        {new Date(booking.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sky-900 font-semibold bg-sky-50/80 p-1.5 rounded">
                      <span>Security Deposit Held:</span>
                      <span>{formatCurrency(booking.depositAmount)} (Pre-Auth Hold)</span>
                    </div>
                  </div>

                  {/* Check-in Handover Verification Action */}
                  <div className="flex items-center justify-between pt-1">
                    {!booking.checkInVerified ? (
                      <button
                        onClick={() => setCheckInModalBooking(booking)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition active:scale-95 shadow-sm shadow-sky-600/20"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Upload Check-in Photos</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Check-in Verified with Photos</span>
                      </span>
                    )}

                    <Link
                      href={`/messages?booking=${booking.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                      <span>Chat with Owner</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Pending Requests Waiting for Owner Response */}
      {pendingBookings.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Pending Requests ({pendingBookings.length})
            </h2>
            <p className="text-xs text-slate-500">
              Deposit is pre-authorized. Awaiting owner confirmation within 24 hours.
            </p>
          </div>

          <div className="space-y-3">
            {pendingBookings.map((b) => {
              const item = listings.find((l) => l.id === b.listingId);
              const owner = mockUsers.find((u) => u.id === item?.ownerId);
              return (
                <div
                  key={b.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      PENDING OWNER APPROVAL
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm mt-1">{item?.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Lender: {owner?.name} • Dates: {new Date(b.startDate).toLocaleDateString()} →{' '}
                      {new Date(b.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-slate-900">
                      {formatCurrency(b.totalFee)}
                    </span>
                    <Link
                      href={`/bookings/${b.id}`}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 3: Past Rental History & Deposit Release Confirmation */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Rental History & Deposit Releases</h2>
          <p className="text-xs text-slate-500">
            View completed bookings, verified deposit release receipts, and leave reviews for lenders.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="divide-y divide-slate-100">
            {pastBookings.map((booking) => {
              const item = listings.find((l) => l.id === booking.listingId);
              const owner = mockUsers.find((u) => u.id === item?.ownerId);
              const isDisputed = booking.status === 'DISPUTED';

              return (
                <div
                  key={booking.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isDisputed
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isDisputed ? 'UNDER ARBITRATION' : 'RETURN CONFIRMED & SETTLED'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(booking.startDate).toLocaleDateString()} -{' '}
                        {new Date(booking.endDate).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm">{item?.title}</h4>
                    <div className="text-xs text-slate-500">
                      Lender: <span className="font-medium text-slate-800">{owner?.name}</span> •
                      Deposit Hold: <span className="font-semibold text-sky-700">{formatCurrency(booking.depositAmount)}</span>
                      {!isDisputed && (
                        <span className="text-emerald-600 font-semibold ml-2">
                          ✓ Voided & Released to Card
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {!isDisputed && (
                      <button
                        onClick={() => setReviewModalBooking(booking)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>Leave Review</span>
                      </button>
                    )}

                    <Link
                      href={`/bookings/${booking.id}`}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold"
                    >
                      Receipt & Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Handover / Photo Check-in Modal */}
      {checkInModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-slate-900 text-base">Handover Photo Check-in</h3>
              </div>
              <button
                onClick={() => setCheckInModalBooking(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Documenting equipment condition at pickup timestamp protects your security deposit against
              pre-existing cosmetic wear or missing accessories.
            </p>

            {/* Photo Previews */}
            <div>
              <span className="text-xs font-bold text-slate-700 block mb-2">Check-in Photo Evidence (2 uploaded)</span>
              <div className="grid grid-cols-2 gap-2">
                {uploadedPhotos.map((photo, i) => (
                  <div key={i} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200">
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-950/70 text-[9px] text-white">
                      Verified Timestamp
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Handover Notes / Verification Signoff
              </label>
              <textarea
                rows={3}
                value={checkInNotes}
                onChange={(e) => setCheckInNotes(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleConfirmCheckIn}
                className="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition"
              >
                Confirm Condition & Activate Rental
              </button>
              <button
                onClick={() => setCheckInModalBooking(null)}
                className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-base">Rate Lender & Equipment</h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalBooking(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            {reviewSuccess ? (
              <div className="py-8 text-center text-emerald-600 font-bold text-sm">
                ✓ Thank you! Review submitted to the community.
              </div>
            ) : (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 text-amber-400 hover:scale-110 transition"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Your Review</label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition"
                  >
                    Submit Review
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewModalBooking(null)}
                    className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
