'use client';

import { useState, useEffect } from 'react';
import { mockUsers, mockListings, mockBookings, mockReviews, mockMessages } from './mock-data';
import { User, Listing, Booking, Review, Message } from './types';

const STORAGE_KEYS = {
  CURRENT_USER: 'rentora_current_user_v2',
  LISTINGS: 'rentora_listings_v2_inr',
  BOOKINGS: 'rentora_bookings_v2_inr',
  MESSAGES: 'rentora_messages_v2_inr',
  REVIEWS: 'rentora_reviews_v2_inr',
};

export function useRentoraStore() {
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[1]); // Default to Maya Lin (Renter & aspiring owner)
  const [listings, setListings] = useState<Listing[]>(mockListings);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [reviews, setReviews] = useState<Review[]>(mockReviews);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize from localStorage or defaults
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      const storedListings = localStorage.getItem(STORAGE_KEYS.LISTINGS);
      const storedBookings = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      const storedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      const storedReviews = localStorage.getItem(STORAGE_KEYS.REVIEWS);

      if (storedUser) setCurrentUser(JSON.parse(storedUser));
      
      if (storedListings) {
        const parsed = JSON.parse(storedListings);
        const existingIds = new Set(parsed.map((p: any) => p.id));
        const newMocks = mockListings.filter((m) => !existingIds.has(m.id));
        const merged = [...parsed, ...newMocks];
        setListings(merged);
        localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(merged));
      } else {
        localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(mockListings));
      }

      if (storedBookings) {
        const parsedBookings = JSON.parse(storedBookings);
        const existingBookingIds = new Set(parsedBookings.map((b: any) => b.id));
        const newMockBookings = mockBookings.filter((mb) => !existingBookingIds.has(mb.id));
        const mergedBookings = [...parsedBookings, ...newMockBookings];
        setBookings(mergedBookings);
        localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(mergedBookings));
      } else {
        localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(mockBookings));
      }

      if (storedMessages) setMessages(JSON.parse(storedMessages));
      if (storedReviews) setReviews(JSON.parse(storedReviews));
    } catch (e) {
      console.warn('Error reading from localStorage:', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync state helpers
  const switchUser = (user: User) => {
    setCurrentUser(user);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    }
  };

  const addListing = (newListing: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>) => {
    const listing: Listing = {
      ...newListing,
      id: `list_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [listing, ...listings];
    setListings(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(updated));
    }
    return listing;
  };

  const updateListingStatus = (listingId: string, status: 'ACTIVE' | 'PAUSED') => {
    const updated = listings.map((l) => (l.id === listingId ? { ...l, status } : l));
    setListings(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(updated));
    }
  };

  const deleteListing = (listingId: string) => {
    const updated = listings.filter((l) => l.id !== listingId);
    setListings(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(updated));
    }
  };

  const createBooking = (bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>) => {
    const booking: Booking = {
      ...bookingData,
      id: `book_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [booking, ...bookings];
    setBookings(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
    }
    return booking;
  };

  const updateBookingStatus = (
    bookingId: string,
    status: Booking['status'],
    additionalFields?: Partial<Booking>
  ) => {
    const updated = bookings.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            status,
            ...additionalFields,
            updatedAt: new Date().toISOString(),
          }
        : b
    );
    setBookings(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
    }
  };

  const addMessage = (bookingId: string | null, receiverId: string, content: string) => {
    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      bookingId,
      senderId: currentUser.id,
      receiverId,
      content,
      timestamp: new Date().toISOString(),
      read: false,
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(updated));
    }
    return newMsg;
  };

  const addReview = (newReview: Omit<Review, 'id' | 'createdAt'>) => {
    const review: Review = {
      ...newReview,
      id: `rev_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [review, ...reviews];
    setReviews(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(updated));
    }
    return review;
  };

  const resetToSampleData = () => {
    setCurrentUser(mockUsers[0]); // Alex Rivera
    setListings(mockListings);
    setBookings(mockBookings);
    setMessages(mockMessages);
    setReviews(mockReviews);
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  };

  return {
    currentUser,
    switchUser,
    listings,
    bookings,
    messages,
    reviews,
    isLoaded,
    addListing,
    updateListingStatus,
    deleteListing,
    createBooking,
    updateBookingStatus,
    addMessage,
    addReview,
    resetToSampleData,
  };
}

export const useRentPulseStore = useRentoraStore;
