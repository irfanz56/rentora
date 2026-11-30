'use client';

import { useState, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CreditCard,
  Lock,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  AlertCircle,
  MapPin,
  ArrowLeft,
  Sparkles,
  Info,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { stripeService } from '@/lib/stripe';
import { formatCurrency, calculateRentalPricing } from '@/lib/utils';

export default function CheckoutPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const listingId = params?.listingId as string;
  const { listings, currentUser, createBooking } = useRentPulseStore();

  const listing = listings.find((l) => l.id === listingId);
  const owner = mockUsers.find((u) => u.id === listing?.ownerId);

  // Dates from query or defaults
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
  const startDate = searchParams.get('start') || today;
  const endDate = searchParams.get('end') || tomorrow;

  // Form states
  const [cardName, setCardName] = useState('Maya Lin');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvc, setCardCvc] = useState('888');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  const pricing = useMemo(() => {
    if (!listing) return null;
    return calculateRentalPricing(
      listing.dailyRate,
      listing.weeklyRate,
      startDate,
      endDate,
      listing.securityDeposit
    );
  }, [listing, startDate, endDate]);

  const images = useMemo(() => {
    try {
      return JSON.parse(listing?.images || '[]');
    } catch {
      return [];
    }
  }, [listing]);

  if (!listing || !pricing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Checkout session expired</h2>
        <Link href="/" className="mt-4 inline-block text-sky-600 hover:underline">
          Return to directory
        </Link>
      </div>
    );
  }

  const handleAuthorizeAndBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeTerms) return;

    setIsSubmitting(true);

    try {
      // 1. Trigger Stripe Payment Intent and Pre-auth Deposit Hold
      const stripeResult = await stripeService.createRentalPaymentIntent({
        bookingId: `temp_${Date.now()}`,
        renterId: currentUser.id,
        ownerStripeAccountId: owner?.stripeAccountId,
        rentalFee: pricing.rentalFee,
        serviceFee: pricing.serviceFee,
        depositAmount: pricing.depositAmount,
      });

      // 2. Persist to booking store in PENDING state
      const newBooking = createBooking({
        listingId: listing.id,
        renterId: currentUser.id,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        durationDays: pricing.durationDays,
        dailyRateSnapshot: pricing.dailyRate,
        rentalFee: pricing.rentalFee,
        serviceFee: pricing.serviceFee,
        depositAmount: pricing.depositAmount,
        totalFee: pricing.totalFee,
        status: 'PENDING',
        stripePaymentIntentId: stripeResult.paymentIntentId,
        stripeDepositHoldId: stripeResult.depositHoldId,
        checkInVerified: false,
        returnVerified: false,
      });

      setConfirmedBookingId(newBooking.id);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Return link */}
      <Link
        href={`/listings/${listing.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to listing details
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Stripe Payment Form & Pre-Auth Disclosures */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800">
                STAGE 1 OF RESERVATION
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Confirm & Pre-Authorize
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Rental fees and refundable deposit will be authorized on your card. Funds are held until owner confirmation.
            </p>
          </div>

          {/* Renter Identity Verification Status Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100'}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900 text-sm">{currentUser.name}</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-xs text-slate-500">Renting with verified credentials ({currentUser.email})</div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              Verified
            </span>
          </div>

          {/* Stripe Payment Method Card */}
          <form onSubmit={handleAuthorizeAndBook} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-slate-900 text-base">Payment & Deposit Hold Card</h3>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Lock className="w-3.5 h-3.5" />
                <span>256-Bit SSL Encrypted</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Cardholder Full Name
                </label>
                <input
                  type="text"
                  required
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Card Number
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full pl-3.5 pr-20 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      STRIPE
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Expiration (MM/YY)
                  </label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    CVC Code
                  </label>
                  <input
                    type="text"
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Crucial Security Deposit Pre-Auth Notice */}
            <div className="bg-sky-50/80 rounded-xl p-4 border border-sky-200 space-y-2">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                <div className="text-xs text-sky-950 space-y-1">
                  <span className="font-bold block">
                    How Deposit Pre-Authorization Works
                  </span>
                  <p className="text-sky-800">
                    Your card will be pre-authorized for the refundable deposit amount of{' '}
                    <strong className="text-sky-950">{formatCurrency(pricing.depositAmount)}</strong>.
                    This hold is <strong>never captured</strong> as long as the equipment is returned in satisfactory condition.
                    It is automatically released back to your card right after check-out.
                  </p>
                </div>
              </div>
            </div>

            {/* Agreement Checkbox */}
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 pt-2">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500"
              />
              <span>
                I agree to the peer-to-peer rental agreement, agree to upload arrival condition photos during handover,
                and authorize Stripe to place a temporary deposit hold.
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !agreeTerms}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-sky-600/30 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Communicating with Stripe Connect...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Authorize {formatCurrency(pricing.totalFee)} & Send Request</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Order Summary & Item Card */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md space-y-5">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
              Rental Summary
            </h3>

            {/* Item Mini Card */}
            <div className="flex gap-3">
              <img
                src={images[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200'}
                alt={listing.title}
                className="w-20 h-20 rounded-xl object-cover border border-slate-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-sky-600 uppercase">
                  {listing.category}
                </span>
                <h4 className="font-bold text-slate-900 text-sm truncate">{listing.title}</h4>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span className="truncate">{listing.location}</span>
                </div>
              </div>
            </div>

            {/* Dates Card */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-sky-600" />
                <div>
                  <span className="text-slate-500 block">Rental Window</span>
                  <span className="font-bold text-slate-900">
                    {new Date(startDate).toLocaleDateString()} → {new Date(endDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <span className="px-2 py-1 rounded bg-white font-bold text-slate-700 border border-slate-200">
                {pricing.durationDays} Day{pricing.durationDays > 1 ? 's' : ''}
              </span>
            </div>

            {/* Cost Breakdown */}
            <div className="space-y-2.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>
                  Rental Fee ({formatCurrency(pricing.dailyRate)} × {pricing.durationDays}d)
                </span>
                <span className="font-semibold text-slate-900">{formatCurrency(pricing.rentalFee)}</span>
              </div>

              <div className="flex justify-between">
                <span>Platform Service Fee (10%)</span>
                <span className="font-semibold text-slate-900">{formatCurrency(pricing.serviceFee)}</span>
              </div>

              <div className="flex justify-between text-sky-900 font-semibold bg-sky-50 p-2 rounded-lg border border-sky-100">
                <span>Refundable Security Deposit (Hold)</span>
                <span>{formatCurrency(pricing.depositAmount)}</span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                <div>
                  <span className="text-sm font-bold text-slate-900 block">Total Pre-Authorized</span>
                  <span className="text-[10px] text-slate-400">Captured only upon owner confirmation</span>
                </div>
                <span className="text-xl font-extrabold text-slate-900">
                  {formatCurrency(pricing.totalFee)}
                </span>
              </div>
            </div>

            {/* Owner Acceptance Timer Note */}
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                Owner <strong>{owner?.name}</strong> has 24 hours to confirm your dates. If they decline or expire,
                the authorization hold is immediately voided.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal when submitted */}
      {confirmedBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-2xl space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-extrabold text-slate-900">Booking Request Sent!</h3>
            <p className="text-xs text-slate-600">
              Your dates and pre-authorization of {formatCurrency(pricing.totalFee)} are registered.
              We notified owner <strong>{owner?.name}</strong> to accept your request within 24 hours.
            </p>

            <div className="p-3 bg-slate-50 rounded-xl text-left text-xs space-y-1.5 border border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>Booking ID:</span>
                <span className="font-mono font-bold text-slate-900">{confirmedBookingId}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Deposit Hold Status:</span>
                <span className="font-semibold text-sky-600">Authorized (Pre-Hold)</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Next Lifecycle Step:</span>
                <span className="font-semibold text-amber-600">Waiting for Owner Acceptance</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Link
                href={`/bookings/${confirmedBookingId}`}
                className="flex-1 py-2.5 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition"
              >
                Track Booking Lifecycle →
              </Link>
              <Link
                href="/dashboard/renter"
                className="py-2.5 px-3 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
              >
                My Rentals
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
