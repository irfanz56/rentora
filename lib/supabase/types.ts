export type UserRole = 'RENTER' | 'OWNER' | 'ADMIN';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  role: UserRole;
  phone?: string | null;
  bio?: string | null;
  identityVerified: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  stripeAccountId?: string | null;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt?: string;
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          avatar_url: string | null;
          role: string;
          phone: string | null;
          bio: string | null;
          identity_verified: boolean;
          email_verified: boolean;
          phone_verified: boolean;
          stripe_account_id: string | null;
          rating: number;
          review_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          avatar_url?: string | null;
          role?: string;
          phone?: string | null;
          bio?: string | null;
          identity_verified?: boolean;
          email_verified?: boolean;
          phone_verified?: boolean;
          stripe_account_id?: string | null;
          rating?: number;
          review_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          avatar_url?: string | null;
          role?: string;
          phone?: string | null;
          bio?: string | null;
          identity_verified?: boolean;
          email_verified?: boolean;
          phone_verified?: boolean;
          stripe_account_id?: string | null;
          rating?: number;
          review_count?: number;
          updated_at?: string;
        };
      };
      listings: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          description: string;
          category: string;
          tags: string;
          daily_rate: number;
          weekly_rate: number | null;
          hourly_rate: number | null;
          replacement_value: number;
          security_deposit: number;
          location: string;
          city: string;
          neighborhood: string | null;
          min_rental_days: number;
          status: string;
          images: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          title: string;
          description: string;
          category: string;
          tags?: string;
          daily_rate: number;
          weekly_rate?: number | null;
          hourly_rate?: number | null;
          replacement_value: number;
          security_deposit: number;
          location: string;
          city: string;
          neighborhood?: string | null;
          min_rental_days?: number;
          status?: string;
          images?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          category?: string;
          tags?: string;
          daily_rate?: number;
          weekly_rate?: number | null;
          hourly_rate?: number | null;
          replacement_value?: number;
          security_deposit?: number;
          location?: string;
          city?: string;
          neighborhood?: string | null;
          min_rental_days?: number;
          status?: string;
          images?: string;
          updated_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          listing_id: string;
          renter_id: string;
          start_date: string;
          end_date: string;
          total_fee: number;
          deposit_amount: number;
          rental_fee: number;
          service_fee: number;
          status: string;
          stripe_payment_intent_id: string | null;
          stripe_deposit_hold_id: string | null;
          check_in_verified: boolean;
          return_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          renter_id: string;
          start_date: string;
          end_date: string;
          total_fee: number;
          deposit_amount: number;
          rental_fee: number;
          service_fee: number;
          status?: string;
          stripe_payment_intent_id?: string | null;
          stripe_deposit_hold_id?: string | null;
          check_in_verified?: boolean;
          return_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: string;
          check_in_verified?: boolean;
          return_verified?: boolean;
          updated_at?: string;
        };
      };
    };
  };
}
