'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  RotateCcw,
  AlertCircle,
  Camera,
  MapPin,
  Calendar,
  MessageSquare,
  Send,
  Lock,
  ArrowLeft,
  DollarSign,
  UserCheck,
  ExternalLink,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';
import { stripeService } from '@/lib/stripe';

const STAGES = [
  { key: 'PENDING', label: '1. Request Pending', desc: 'Stripe deposit & fee pre-authorized' },
  { key: 'ACCEPTED', label: '2. Confirmed', desc: 'Owner approved dates' },
  { key: 'ACTIVE', label: '3. Handover Check-in', desc: 'Condition verified with photos' },
  { key: 'COMPLETED', label: '4. Return Inspected', desc: 'Owner confirmed safe return' },
  { key: 'SETTLED', label: '5. Settled & Released', desc: 'Payout sent, deposit refunded' },
];

export default function BookingDetailPage() {
  const params = useParams();
  const bookingId = params?.id as string;
  const {
    bookings,
    listings,
    currentUser,
    updateBookingStatus,
    messages,
    addMessage,
  } = useRentPulseStore();

  const booking = bookings.find((b) => b.id === bookingId);
  const listing = listings.find((l) => l.id === booking?.listingId);
  const renter = mockUsers.find((u) => u.id === booking?.renterId);
  const owner = mockUsers.find((u) => u.id === listing?.ownerId);

  // In-app chat for this booking
  const bookingMessages = messages.filter((m) => m.bookingId === bookingId);
  const [chatInput, setChatInput] = useState('');

  // Handover Photo Check-in State
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [checkInNotesInput, setCheckInNotesInput] = useState('Picked up in person. Checked lens optics, clean sensor, all 3 batteries charged.');
  const [checkInPhotosList, setCheckInPhotosList] = useState<string[]>([
    'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=600&auto=format&fit=crop&q=80',
  ]);

  // Return & Settlement State
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnNotesInput, setReturnNotesInput] = useState('Equipment returned safely in good condition. Cables and original case accounted for.');

  // Dispute Filing State
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('Lens filter thread damaged and deep scratch on front element.');
  const [disputeClaimAmount, setDisputeClaimAmount] = useState(150);

  // Alert banner
  const [statusNotification, setStatusNotification] = useState<string | null>(null);

  if (!booking || !listing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Booking Record Not Found</h2>
        <Link href="/" className="mt-4 inline-block text-sky-600 hover:underline">
          Return to directory
        </Link>
      </div>
    );
  }

  const isOwner = currentUser.id === owner?.id;
  const isRenter = currentUser.id === renter?.id;
  const images: string[] = JSON.parse(listing.images || '[]');

  // Determine current active pipeline stage index
  let currentStageIndex = 0;
  if (booking.status === 'PENDING') currentStageIndex = 0;
  else if (booking.status === 'ACCEPTED') currentStageIndex = 1;
  else if (booking.status === 'ACTIVE') currentStageIndex = 2;
  else if (booking.status === 'COMPLETED') currentStageIndex = 4;
  else if (booking.status === 'DISPUTED') currentStageIndex = 3;

  // Actions
  const handleOwnerAccept = () => {
    updateBookingStatus(booking.id, 'ACCEPTED');
    setStatusNotification('Booking accepted! The renter has been notified to proceed with handover.');
    setTimeout(() => setStatusNotification(null), 4000);
  };

  const handleRenterCheckIn = () => {
    updateBookingStatus(booking.id, 'ACTIVE', {
      checkInVerified: true,
      checkInAt: new Date().toISOString(),
      checkInNotes: checkInNotesInput,
      checkInPhotos: JSON.stringify(checkInPhotosList),
    });
    setShowCheckInModal(false);
    setStatusNotification('Check-in photos confirmed! Rental is now Active in the field.');
    setTimeout(() => setStatusNotification(null), 4000);
  };

  const handleOwnerReturnSettlement = async () => {
    await stripeService.releaseDepositHold(
      booking.stripeDepositHoldId || 'hold_auth_mock'
    );
    updateBookingStatus(booking.id, 'COMPLETED', {
      returnVerified: true,
      returnAt: new Date().toISOString(),
      returnNotes: returnNotesInput,
    });
    setShowReturnModal(false);
    setStatusNotification(
      `Return confirmed! The ${formatCurrency(booking.depositAmount)} deposit hold was released to the renter, and the ${formatCurrency(booking.rentalFee)} payout transferred to your bank.`
    );
    setTimeout(() => setStatusNotification(null), 5000);
  };

  const handleFileDispute = () => {
    updateBookingStatus(booking.id, 'DISPUTED', {
      disputeStatus: 'OPEN',
      disputeReason: disputeReason,
      disputeClaimAmount: disputeClaimAmount,
    });
    setShowDisputeModal(false);
    setStatusNotification(
      `Dispute filed. Platform administrators will arbitrate the ${formatCurrency(disputeClaimAmount)} claim from the held deposit.`
    );
    setTimeout(() => setStatusNotification(null), 5000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const receiverId = isOwner ? (renter?.id || 'user_maya') : (owner?.id || 'user_alex');
    addMessage(booking.id, receiverId, chatInput.trim());
    setChatInput('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <Link
          href={isOwner ? '/dashboard/owner' : '/dashboard/renter'}
          className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <span className="font-mono text-slate-400">Booking ID: {booking.id}</span>
      </div>

      {/* Status Notification */}
      {statusNotification && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{statusNotification}</span>
          </div>
          <button onClick={() => setStatusNotification(null)} className="text-emerald-700 font-bold ml-4">
            ✕
          </button>
        </div>
      )}

      {/* Main Booking Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <img
            src={images[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100'}
            alt={listing.title}
            className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-sm"
          />

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                {listing.category}
              </span>
              <span className="text-xs text-slate-400">
                Created {new Date(booking.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {listing.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <div className="flex items-center gap-1 text-slate-700 font-medium">
                <Calendar className="w-3.5 h-3.5 text-sky-600" />
                <span>
                  {new Date(booking.startDate).toLocaleDateString()} →{' '}
                  {new Date(booking.endDate).toLocaleDateString()} ({booking.durationDays}d)
                </span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1 text-slate-700 font-medium">
                <MapPin className="w-3.5 h-3.5 text-sky-600" />
                <span>{listing.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status Badge & Stage Actions */}
        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                booking.status === 'PENDING'
                  ? 'bg-amber-100 text-amber-800'
                  : booking.status === 'ACCEPTED'
                  ? 'bg-sky-100 text-sky-800'
                  : booking.status === 'ACTIVE'
                  ? 'bg-indigo-100 text-indigo-800'
                  : booking.status === 'COMPLETED'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {booking.status}
            </span>
          </div>

          <div className="text-xs text-slate-500">
            Total Authorized:{' '}
            <strong className="text-slate-900 text-sm">{formatCurrency(booking.totalFee)}</strong>
          </div>
        </div>
      </div>

      {/* Visual 5-Stage Reservation Lifecycle Tracker */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Reservation Lifecycle & Handover Progress
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {STAGES.map((stage, idx) => {
            const isDone = idx < currentStageIndex || booking.status === 'COMPLETED';
            const isCurrent = idx === currentStageIndex && booking.status !== 'COMPLETED';

            return (
              <div
                key={stage.key}
                className={`p-3 rounded-xl border text-xs space-y-1 transition ${
                  isCurrent
                    ? 'border-sky-500 bg-sky-50/70 shadow-sm'
                    : isDone
                    ? 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                    : 'border-slate-100 bg-slate-50 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-bold ${isCurrent ? 'text-sky-900' : isDone ? 'text-emerald-800' : 'text-slate-500'}`}>
                    {stage.label}
                  </span>
                  {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-2">{stage.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lifecycle Interactive Action Card */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/20 text-sky-300 uppercase">
              NEXT LIFECYCLE ACTION
            </span>
            <h3 className="text-lg font-bold text-white mt-1">
              {booking.status === 'PENDING' && 'Pending Lender Confirmation'}
              {booking.status === 'ACCEPTED' && 'Handover Check-in Pending'}
              {booking.status === 'ACTIVE' && 'Rental Active in Field'}
              {booking.status === 'COMPLETED' && 'Booking Completed & Settled'}
              {booking.status === 'DISPUTED' && 'Damage Claim Under Admin Arbitration'}
            </h3>
            <p className="text-xs text-slate-300 max-w-xl mt-0.5">
              {booking.status === 'PENDING' &&
                'Renter has pre-authorized fees & deposit. Owner must accept within 24 hours.'}
              {booking.status === 'ACCEPTED' &&
                'Equipment ready for pickup. Renter and owner inspect gear and record check-in photos.'}
              {booking.status === 'ACTIVE' &&
                'Gear currently in use. When returned, owner inspects condition to release deposit.'}
              {booking.status === 'COMPLETED' &&
                'Return verified without damage. Deposit hold voided on renter card; payout sent to owner.'}
              {booking.status === 'DISPUTED' &&
                `Owner filed a claim of $${booking.disputeClaimAmount}. Admin is reviewing inspection photos.`}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {booking.status === 'PENDING' && (
              <button
                onClick={handleOwnerAccept}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition active:scale-95"
              >
                Owner: Accept Request
              </button>
            )}

            {booking.status === 'ACCEPTED' && (
              <button
                onClick={() => setShowCheckInModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-md transition active:scale-95"
              >
                <Camera className="w-4 h-4" />
                <span>Upload Check-in Photos</span>
              </button>
            )}

            {booking.status === 'ACTIVE' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowReturnModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition active:scale-95"
                >
                  Confirm Return & Release Deposit
                </button>
                <button
                  onClick={() => setShowDisputeModal(true)}
                  className="px-3.5 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-semibold text-xs transition"
                >
                  Report Damage
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Details & Inspection on Left, Contextual Chat on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (7 cols): Condition Inspections & Payment Receipts */}
        <div className="lg:col-span-7 space-y-6">
          {/* Handover Condition Inspection Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-slate-900 text-base">Handover Condition Report</h3>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                  booking.checkInVerified
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {booking.checkInVerified ? '✓ Check-in Verified' : 'Awaiting Check-in Photos'}
              </span>
            </div>

            {booking.checkInVerified ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <strong>Notes:</strong> {booking.checkInNotes}
                </p>

                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                    Check-in Photo Documentation
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {JSON.parse(booking.checkInPhotos || '[]').map((photo: string, i: number) => (
                      <div key={i} className="aspect-video rounded-xl overflow-hidden border border-slate-200">
                        <img src={photo} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-500 text-xs">
                Photos have not been recorded yet for this handover. Both renter and owner should inspect and verify.
              </div>
            )}
          </div>

          {/* Stripe Financial Breakdown & Pre-Authorization Hold Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-slate-900 text-base">Stripe Authorization & Deposit Hold</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {booking.stripePaymentIntentId}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Rental Fee ({booking.durationDays} days @ ${booking.dailyRateSnapshot}/d)</span>
                <span className="font-semibold text-slate-900">{formatCurrency(booking.rentalFee)}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Service Fee (10%)</span>
                <span className="font-semibold text-slate-900">{formatCurrency(booking.serviceFee)}</span>
              </div>
              <div className="flex justify-between bg-sky-50/80 p-2.5 rounded-lg border border-sky-100 text-sky-950 font-semibold">
                <div>
                  <span>Refundable Security Deposit (Hold)</span>
                  <span className="text-[10px] text-sky-700 block">Stripe Manual Capture Hold</span>
                </div>
                <span>{formatCurrency(booking.depositAmount)}</span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900 text-sm">
                <span>Total Pre-Authorized Today</span>
                <span>{formatCurrency(booking.totalFee)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Embedded Contextual In-App Chat */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md flex flex-col h-[520px]">
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-xs">
                  {isOwner ? renter?.name[0] : owner?.name[0]}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    {isOwner ? renter?.name : owner?.name}
                  </h4>
                  <span className="text-[10px] text-emerald-600 font-medium">● Online • Booking Coordination</span>
                </div>
              </div>

              <Link
                href="/messages"
                className="text-[11px] font-semibold text-sky-600 hover:underline"
              >
                Open Full Messenger →
              </Link>
            </div>

            {/* Chat Messages scroll area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
              {bookingMessages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center text-slate-400">
                  <p>Send a message to coordinate pickup timing and location.</p>
                </div>
              ) : (
                bookingMessages.map((msg) => {
                  const isMe = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 leading-relaxed ${
                          isMe
                            ? 'bg-sky-600 text-white rounded-tr-none'
                            : 'bg-slate-100 text-slate-800 rounded-tl-none'
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[9px] text-slate-400 mt-0.5 px-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Chat Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 flex gap-2">
              <input
                type="text"
                placeholder="Type coordination message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white transition active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Check-in Modal */}
      {showCheckInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-slate-900 text-base">Handover Photo Check-in</h3>
              </div>
              <button onClick={() => setShowCheckInModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <p className="text-xs text-slate-600">
              Verify the item condition at the time of handover. These photos serve as cryptographic condition proof
              if an inspection dispute occurs.
            </p>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 block">Uploaded Condition Photos (2)</span>
              <div className="grid grid-cols-2 gap-2">
                {checkInPhotosList.map((p, i) => (
                  <div key={i} className="aspect-video rounded-lg overflow-hidden border border-slate-200">
                    <img src={p} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Check-in Notes</label>
              <textarea
                rows={3}
                value={checkInNotesInput}
                onChange={(e) => setCheckInNotesInput(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleRenterCheckIn}
                className="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition"
              >
                Sign Off & Start Rental
              </button>
              <button
                onClick={() => setShowCheckInModal(false)}
                className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return & Release Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-base">Confirm Return & Release Deposit</h3>
              </div>
              <button onClick={() => setShowReturnModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <p className="text-xs text-slate-600">
              Confirm that the renter returned the item in good working order. The {formatCurrency(booking.depositAmount)} security
              deposit hold will be released, and your {formatCurrency(booking.rentalFee)} payout transferred.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Return Notes</label>
              <textarea
                rows={3}
                value={returnNotesInput}
                onChange={(e) => setReturnNotesInput(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleOwnerReturnSettlement}
                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
              >
                Confirm Return & Settle Payout
              </button>
              <button
                onClick={() => setShowReturnModal(false)}
                className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Damage Dispute Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-base">File a Damage Claim</h3>
              </div>
              <button onClick={() => setShowDisputeModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <p className="text-xs text-slate-600">
              If the item was damaged during the rental, you can file a claim against the pre-authorized security deposit of{' '}
              <strong>{formatCurrency(booking.depositAmount)}</strong>. Platform admins arbitrate using check-in and check-out photos.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Requested Deduction Amount (max {formatCurrency(booking.depositAmount)})
              </label>
              <input
                type="number"
                max={booking.depositAmount}
                min="10"
                value={disputeClaimAmount}
                onChange={(e) => setDisputeClaimAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Description of Damage</label>
              <textarea
                rows={3}
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleFileDispute}
                className="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition"
              >
                Submit Dispute to Admin
              </button>
              <button
                onClick={() => setShowDisputeModal(false)}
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
