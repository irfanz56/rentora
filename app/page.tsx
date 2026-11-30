'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  Calendar,
  DollarSign,
  MapPin,
  ShieldCheck,
  Star,
  Camera,
  Wrench,
  Tent,
  Tv,
  Music,
  Radio,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';

const CATEGORIES = [
  { id: 'all', name: 'All Gear', icon: Sparkles },
  { id: 'Photography & Video', name: 'Cameras & Video', icon: Camera },
  { id: 'Drone & Tech', name: 'Drones & Tech', icon: Radio },
  { id: 'Camping & Outdoors', name: 'Camping & Outdoors', icon: Tent },
  { id: 'Power Tools', name: 'Power Tools', icon: Wrench },
  { id: 'Party Supplies', name: 'Audio & Events', icon: Music },
];

export default function HomePage() {
  const { listings, isLoaded } = useRentPulseStore();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [selectedCity, setSelectedCity] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(24);

  // Available unique cities
  const availableCities = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((l) => {
      if (l.city) set.add(l.city);
    });
    return Array.from(set).sort();
  }, [listings]);

  // Dynamic category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: listings.filter((l) => l.status === 'ACTIVE').length,
    };
    listings.forEach((l) => {
      if (l.status === 'ACTIVE') {
        counts[l.category] = (counts[l.category] || 0) + 1;
      }
    });
    return counts;
  }, [listings]);

  // Filter listings
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      // Status check
      if (item.status !== 'ACTIVE') return false;

      // Category check
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      // Keyword query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesTags = item.tags.toLowerCase().includes(query);
        const matchesLocation = item.location.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesTags && !matchesLocation) {
          return false;
        }
      }

      // Price slider
      if (item.dailyRate > maxPrice) {
        return false;
      }

      // City filter
      if (selectedCity !== 'all' && item.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      return true;
    });
  }, [listings, selectedCategory, searchQuery, maxPrice, selectedCity]);

  return (
    <div className="min-h-screen pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white pt-14 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Glow ambient background elements */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-sky-500/20 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-[400px] h-[250px] bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-sky-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Pre-Authorized Stripe Deposits & Identity Verified Members</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
            Rent top-tier physical gear{' '}
            <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-indigo-300 bg-clip-text text-transparent">
              directly from trusted peers.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            From cinema cameras and drone rigs to overlanding rooftop tents and heavy-duty power tools.
            Rent what you need, monetize what you own.
          </p>

          {/* Search & Filter Bar Card */}
          <div className="bg-white/95 text-slate-900 rounded-2xl p-3 sm:p-4 shadow-2xl backdrop-blur-md max-w-4xl mx-auto mt-8 border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-left">
              {/* Keyword Search */}
              <div className="relative border-b md:border-b-0 md:border-r border-slate-200 pb-2 md:pb-0 md:pr-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Find Item
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Search className="w-4 h-4 text-sky-600 shrink-0" />
                  <input
                    type="text"
                    placeholder="FX3 camera, tent, saw..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-sm font-medium bg-transparent focus:outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Location / City */}
              <div className="relative border-b md:border-b-0 md:border-r border-slate-200 pb-2 md:pb-0 md:pr-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Location
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                  <select
                    value={selectedCity}
                    onChange={(e) => {
                      setSelectedCity(e.target.value);
                      setVisibleCount(24);
                    }}
                    className="w-full text-sm font-medium bg-transparent focus:outline-none text-slate-800 cursor-pointer"
                  >
                    <option value="all">Any City (All Locations)</option>
                    {availableCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date Filter Window */}
              <div className="relative border-b md:border-b-0 md:border-r border-slate-200 pb-2 md:pb-0 md:pr-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Rental Window
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="w-4 h-4 text-sky-600 shrink-0" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="text-xs font-medium bg-transparent focus:outline-none text-slate-700 w-full"
                  />
                </div>
              </div>

              {/* Price Range Filter Slider */}
              <div className="relative flex flex-col justify-center">
                <div className="flex justify-between items-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <span>Max Rate</span>
                  <span className="text-sky-600 font-bold">{formatCurrency(maxPrice)}/day</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="4000"
                  step="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full mt-2 accent-sky-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            const count = categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setVisibleCount(24);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition shrink-0 border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-100/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-sky-400' : 'text-slate-500'}`} />
                <span>{cat.name}</span>
                {count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Listings Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {selectedCategory === 'all' ? 'Featured Available Gear' : selectedCategory}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Showing {Math.min(visibleCount, filteredListings.length)} of {filteredListings.length} verified item{filteredListings.length === 1 ? '' : 's'} available with instant deposit holds
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Verified Owners
            </span>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mx-auto mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">No matching gear found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Try adjusting your price slider, clearing your search keywords, or switching categories.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setMaxPrice(3500);
                setSelectedCity('all');
                setVisibleCount(24);
              }}
              className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.slice(0, visibleCount).map((listing) => {
              const images: string[] = JSON.parse(listing.images || '[]');
              const heroImage = images[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800';
              const owner = mockUsers.find((u) => u.id === listing.ownerId);

              return (
                <Link
                  key={listing.id}
                  href={`/listings/${listing.id}`}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col"
                >
                  {/* Image Container with Badge */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={heroImage}
                      alt={listing.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Category pill */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-md text-[11px] font-semibold text-white">
                      {listing.category}
                    </div>

                    {/* Location Badge */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur-md text-[11px] font-medium text-slate-700">
                      <MapPin className="w-3 h-3 text-sky-600" />
                      <span>{listing.neighborhood || listing.city}</span>
                    </div>

                    {/* Deposit hold pill */}
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-emerald-500/90 text-white text-[10px] font-bold uppercase tracking-wider">
                      {formatCurrency(listing.securityDeposit)} Hold
                    </div>
                  </div>

                  {/* Content Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Owner Info & Rating */}
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                        <div className="flex items-center gap-1.5">
                          <img
                            src={owner?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                            alt={owner?.name}
                            className="w-4 h-4 rounded-full object-cover"
                          />
                          <span className="font-medium text-slate-700 truncate max-w-[120px]">
                            {owner?.name}
                          </span>
                          {owner?.identityVerified && (
                            <ShieldCheck className="w-3 h-3 text-emerald-500" />
                          )}
                        </div>

                        <div className="flex items-center gap-1 text-slate-700 font-medium">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{owner?.rating.toFixed(1)}</span>
                          <span className="text-slate-400">({owner?.reviewCount})</span>
                        </div>
                      </div>

                      <h3 className="font-bold text-slate-900 text-base line-clamp-2 group-hover:text-sky-600 transition">
                        {listing.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {listing.description}
                      </p>
                    </div>

                    {/* Pricing Footer */}
                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-baseline justify-between">
                      <div>
                        <span className="text-lg font-extrabold text-slate-900">
                          {formatCurrency(listing.dailyRate)}
                        </span>
                        <span className="text-xs text-slate-500 font-medium"> / day</span>
                        {listing.weeklyRate && (
                          <div className="text-[11px] text-emerald-600 font-medium">
                            {formatCurrency(listing.weeklyRate)} / week (Save 25%)
                          </div>
                        )}
                      </div>

                      <span className="text-xs font-semibold text-sky-600 group-hover:translate-x-0.5 transition-transform">
                        Check Dates →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {visibleCount < filteredListings.length && (
            <div className="mt-12 text-center flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setVisibleCount((prev) => prev + 24)}
                className="px-6 py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition shadow-sm hover:shadow"
              >
                Load 24 More Items ({filteredListings.length - visibleCount} remaining)
              </button>
              <button
                onClick={() => setVisibleCount(filteredListings.length)}
                className="px-6 py-3 bg-white text-slate-700 border border-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-50 transition"
              >
                Show All {filteredListings.length} Gear
              </button>
            </div>
          )}
        </>
      )}
      </section>
    </div>
  );
}
