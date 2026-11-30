'use client';

import { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Star,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Info,
  DollarSign,
  AlertCircle,
  MessageSquare,
  Lock,
  ArrowLeft,
  ChevronRight,
  Share2,
  Heart,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { formatCurrency, calculateRentalPricing } from '@/lib/utils';

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const listingId = params?.id as string;
  const { listings, currentUser, reviews } = useRentPulseStore();

  const listing = listings.find((l) => l.id === listingId);
  const owner = mockUsers.find((u) => u.id === listing?.ownerId);

  // Gallery state
  const images: string[] = useMemo(() => {
    try {
      return JSON.parse(listing?.images || '[]');
    } catch {
      return [];
    }
  }, [listing]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Interactive Date Picker state
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(tomorrow);

  // Calculate pricing breakdown dynamically
  const pricing = useMemo(() => {
    if (!listing) return null;
    return calculateRentalPricing(
      listing.dailyRate,
      listing.weeklyRate,
      startDate || today,
      endDate || tomorrow,
      listing.securityDeposit
    );
  }, [listing, startDate, endDate, today, tomorrow]);

  // Reviews for this owner
  const listingReviews = reviews.filter((r) => r.targetUserId === listing?.ownerId);

  if (!listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Item Listing Not Found</h2>
        <p className="text-slate-500 mt-2">The equipment you are looking for may have been archived or removed.</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Gear Directory
        </Link>
      </div>
    );
  }

  const tagsList = listing.tags.split(',').map((t) => t.trim());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumbs & Actions */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-6">
        <div className="flex items-center gap-1.5">
          <Link href="/" className="hover:text-slate-900 transition">Marketplace</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-700">{listing.category}</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-medium truncate max-w-[200px]">{listing.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition text-xs">
            <Share2 className="w-3.5 h-3.5" />
            Share
          </button>
          <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition text-xs">
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            Save
          </button>
        </div>
      </div>

      {/* Main Grid: Gallery & Details on Left, Booking Calculator on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (8 cols): Media Gallery + Specs + Description + Owner Profile */}
        <div className="lg:col-span-8 space-y-8">
          {/* Item Header */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 text-xs font-semibold">
                {listing.category}
              </span>
              <div className="flex items-center gap-1 text-slate-600 text-xs">
                <MapPin className="w-3.5 h-3.5 text-sky-600" />
                <span>{listing.location}</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {listing.title}
            </h1>
          </div>

          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm relative">
              <img
                src={images[activeImageIndex] || images[0]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 right-3 px-3 py-1 rounded-md bg-slate-950/80 backdrop-blur-md text-white text-xs font-medium">
                {activeImageIndex + 1} / {images.length || 1} Photos
              </div>
            </div>

            {/* Thumbnails row */}
            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                      activeImageIndex === idx
                        ? 'border-sky-600 ring-2 ring-sky-500/30'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Owner Identity & Trust Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={owner?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                  alt={owner?.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-white shadow"
                />
                {owner?.identityVerified && (
                  <div className="absolute -bottom-1 -right-1 p-0.5 bg-white rounded-full">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">{owner?.name}</h3>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ID Verified Lender
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                  <div className="flex items-center gap-1 font-semibold text-slate-700">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{owner?.rating.toFixed(2)}</span>
                    <span className="font-normal text-slate-400">({owner?.reviewCount} reviews)</span>
                  </div>
                  <span>•</span>
                  <span>Joined {owner?.createdAt ? new Date(owner.createdAt).getFullYear() : '2023'}</span>
                </div>
                <p className="text-xs text-slate-600 mt-2 max-w-md line-clamp-2">{owner?.bio}</p>
              </div>
            </div>

            <Link
              href={`/messages?user=${owner?.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
              Chat with Owner
            </Link>
          </div>

          {/* Equipment Highlights & Specs Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900">Equipment Specifications</h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Daily Rate</span>
                <span className="text-lg font-extrabold text-slate-900">{formatCurrency(listing.dailyRate)}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Weekly Rate</span>
                <span className="text-lg font-extrabold text-emerald-600">
                  {listing.weeklyRate ? formatCurrency(listing.weeklyRate) : 'N/A'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Security Deposit</span>
                <span className="text-lg font-extrabold text-sky-600">{formatCurrency(listing.securityDeposit)}</span>
                <span className="text-[10px] text-slate-400 block">Hold only</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Replacement Value</span>
                <span className="text-lg font-extrabold text-slate-900">{formatCurrency(listing.replacementValue)}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">Detailed Description</h4>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Tags */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">Equipment Tags</h4>
              <div className="flex flex-wrap gap-2">
                {tagsList.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Handover & Location Privacy Policy */}
            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 flex items-start gap-3">
              <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-900 block">Pickup & Privacy Guarantee</span>
                <p>
                  For privacy and safety, the exact street address is revealed immediately once the owner confirms your booking.
                  Pickup is located in <span className="font-semibold text-slate-800">{listing.location}</span>.
                </p>
              </div>
            </div>
          </div>

          {/* Reviews & Ratings Section */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Verified Reviews ({listingReviews.length})
              </h3>
              <div className="flex items-center gap-1.5 font-bold text-slate-900">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{owner?.rating.toFixed(1)} / 5.0</span>
              </div>
            </div>

            {listingReviews.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No reviews yet for this owner.</p>
            ) : (
              <div className="space-y-4 divide-y divide-slate-100">
                {listingReviews.map((rev) => {
                  const reviewer = mockUsers.find((u) => u.id === rev.authorId);
                  return (
                    <div key={rev.id} className="pt-4 first:pt-0">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <div className="flex items-center gap-2">
                          <img
                            src={reviewer?.avatar || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100'}
                            alt={reviewer?.name}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <span className="font-semibold text-slate-800">{reviewer?.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            Verified Renter
                          </span>
                        </div>
                        <span className="text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 my-1">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{rev.comment}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (4 cols): Sticky Interactive Rental Cost Calculator */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-6">
            {/* Price Header */}
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-3xl font-extrabold text-slate-900">
                  {formatCurrency(listing.dailyRate)}
                </span>
                <span className="text-sm text-slate-500 font-medium"> / day</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-600">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="font-bold">{owner?.rating.toFixed(1)}</span>
                <span className="text-slate-400">({owner?.reviewCount})</span>
              </div>
            </div>

            {/* Date Pickers */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Select Rental Dates
              </label>
              <div className="grid grid-cols-2 gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">START DATE</span>
                  <input
                    type="date"
                    min={today}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs font-medium bg-transparent focus:outline-none text-slate-800 mt-0.5"
                  />
                </div>
                <div className="border-l border-slate-200 pl-2">
                  <span className="text-[10px] font-semibold text-slate-500 block">RETURN DATE</span>
                  <input
                    type="date"
                    min={startDate || today}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs font-medium bg-transparent focus:outline-none text-slate-800 mt-0.5"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Cost Calculator */}
            {pricing && (
              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>
                    {formatCurrency(pricing.dailyRate)} × {pricing.durationDays} day{pricing.durationDays > 1 ? 's' : ''}
                    {pricing.durationDays >= 7 && (
                      <span className="ml-1 text-emerald-600 font-semibold">(Weekly discount)</span>
                    )}
                  </span>
                  <span className="font-semibold text-slate-800">{formatCurrency(pricing.rentalFee)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <div className="flex items-center gap-1">
                    <span>Platform Service Fee</span>
                    <Info className="w-3 h-3 text-slate-400" />
                  </div>
                  <span className="font-semibold text-slate-800">{formatCurrency(pricing.serviceFee)}</span>
                </div>

                <div className="flex justify-between text-slate-600 bg-sky-50/70 p-2.5 rounded-lg border border-sky-100">
                  <div>
                    <span className="font-semibold text-sky-900 block">Refundable Security Deposit</span>
                    <span className="text-[11px] text-sky-700">Pre-auth hold only • Released on return</span>
                  </div>
                  <span className="font-bold text-sky-900">{formatCurrency(pricing.depositAmount)}</span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                  <div>
                    <span className="text-sm font-bold text-slate-900 block">Total Due at Checkout</span>
                    <span className="text-[10px] text-slate-400">Includes deposit hold + fees</span>
                  </div>
                  <span className="text-xl font-extrabold text-slate-900">
                    {formatCurrency(pricing.totalFee)}
                  </span>
                </div>
              </div>
            )}

            {/* CTA Reserve Button */}
            <div className="space-y-3">
              <Link
                href={`/checkout/${listing.id}?start=${startDate}&end=${endDate}`}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-sky-600/30 flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <Lock className="w-4 h-4 text-sky-200" />
                <span>Reserve & Pre-Authorize</span>
              </Link>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>You will not be charged until owner confirms</span>
              </div>
            </div>

            {/* Guarantee Pills */}
            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Free cancellation up to 24 hrs before pickup</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Photo condition check-in verification</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>₹5,00,000 GearGuard peer replacement coverage</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
