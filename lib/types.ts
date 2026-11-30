export type UserRole = 'RENTER' | 'OWNER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  role: string;
  bio?: string | null;
  phone?: string | null;
  identityVerified: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  stripeAccountId?: string | null;
  rating: number;
  reviewCount: number;
  createdAt: string | Date;
}

export interface Listing {
  id: string;
  ownerId: string;
  owner?: User;
  title: string;
  description: string;
  category: string;
  tags: string;
  hourlyRate?: number | null;
  dailyRate: number;
  weeklyRate?: number | null;
  replacementValue: number;
  securityDeposit: number;
  location: string;
  city: string;
  neighborhood?: string | null;
  lat?: number | null;
  lng?: number | null;
  minRentalDays: number;
  status: string; // 'ACTIVE' | 'PAUSED' | 'DRAFT'
  images: string; // JSON string array
  featured?: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
  availabilityBlocks?: AvailabilityBlock[];
  bookings?: Booking[];
}

export interface AvailabilityBlock {
  id: string;
  listingId: string;
  startDate: string | Date;
  endDate: string | Date;
  reason?: string | null;
}

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

export interface Booking {
  id: string;
  listingId: string;
  listing?: Listing;
  renterId: string;
  renter?: User;
  startDate: string | Date;
  endDate: string | Date;
  durationDays: number;
  dailyRateSnapshot: number;
  rentalFee: number;
  serviceFee: number;
  depositAmount: number;
  totalFee: number;
  status: BookingStatus;
  stripePaymentIntentId?: string | null;
  stripeDepositHoldId?: string | null;
  
  // Handover / Check-in
  checkInVerified: boolean;
  checkInAt?: string | Date | null;
  checkInPhotos?: string | null;
  checkInNotes?: string | null;

  // Return / Check-out
  returnVerified: boolean;
  returnAt?: string | Date | null;
  returnPhotos?: string | null;
  returnNotes?: string | null;

  // Dispute & Claim
  disputeStatus?: string;
  disputeReason?: string | null;
  disputeClaimAmount?: number | null;
  disputeResolutionNotes?: string | null;

  createdAt: string | Date;
  updatedAt: string | Date;
  reviews?: Review[];
  messages?: Message[];
}

export interface Review {
  id: string;
  bookingId: string;
  authorId: string;
  author?: User;
  targetUserId: string;
  targetUser?: User;
  rating: number;
  comment: string;
  roleContext: string;
  createdAt: string | Date;
}

export interface Message {
  id: string;
  bookingId?: string | null;
  senderId: string;
  sender?: User;
  receiverId: string;
  receiver?: User;
  content: string;
  timestamp: string | Date;
  read: boolean;
}
