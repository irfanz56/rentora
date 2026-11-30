'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { Profile, UserRole } from '@/lib/supabase/types';
import { useRentPulseStore } from '@/lib/store';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  role: UserRole;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
    phone?: string;
  }) => Promise<{ error: any; needsVerification?: boolean }>;
  signOut: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<{ error: any }>;
  updatePassword: (password: string) => Promise<{ error: any }>;
  resendVerificationEmail: (email: string) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { switchUser, currentUser } = useRentPulseStore();

  const isConfigured = useMemo(() => isSupabaseConfigured(), []);
  const supabase = useMemo(() => createClient(), []);

  // Fetch or construct user profile
  const fetchProfile = async (authUser: User) => {
    try {
      if (isConfigured) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();

        const profileData = data as any;
        if (profileData && !error) {
          const loadedProfile: Profile = {
            id: profileData.id,
            email: profileData.email,
            fullName: profileData.full_name,
            avatarUrl: profileData.avatar_url,
            role: (profileData.role as UserRole) || 'RENTER',
            phone: profileData.phone,
            bio: profileData.bio,
            identityVerified: Boolean(profileData.identity_verified),
            emailVerified: Boolean(profileData.email_verified),
            phoneVerified: Boolean(profileData.phone_verified),
            stripeAccountId: profileData.stripe_account_id,
            rating: Number(profileData.rating) || 5.0,
            reviewCount: Number(profileData.review_count) || 0,
            createdAt: profileData.created_at || new Date().toISOString(),
          };
          setProfile(loadedProfile);

          // Sync with Rentora store
          switchUser({
            id: loadedProfile.id,
            name: loadedProfile.fullName,
            email: loadedProfile.email,
            avatar: loadedProfile.avatarUrl,
            role: loadedProfile.role,
            bio: loadedProfile.bio,
            phone: loadedProfile.phone,
            identityVerified: loadedProfile.identityVerified,
            emailVerified: loadedProfile.emailVerified,
            phoneVerified: loadedProfile.phoneVerified,
            stripeAccountId: loadedProfile.stripeAccountId,
            rating: loadedProfile.rating,
            reviewCount: loadedProfile.reviewCount,
            createdAt: loadedProfile.createdAt,
          });
          return;
        }
      }

      // Fallback: build profile from auth user metadata
      const meta = authUser.user_metadata || {};
      const fallbackProfile: Profile = {
        id: authUser.id,
        email: authUser.email || '',
        fullName: meta.full_name || meta.name || authUser.email?.split('@')[0] || 'Rentora Member',
        avatarUrl:
          meta.avatar_url ||
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
        role: (meta.role as UserRole) || 'RENTER',
        phone: meta.phone || null,
        bio: meta.bio || `${meta.role === 'OWNER' ? 'Equipment Owner' : 'Verified Renter'} on Rentora`,
        identityVerified: true,
        emailVerified: Boolean(authUser.email_confirmed_at),
        phoneVerified: Boolean(meta.phone),
        stripeAccountId: meta.stripe_account_id || null,
        rating: 5.0,
        reviewCount: 0,
        createdAt: authUser.created_at,
      };

      setProfile(fallbackProfile);

      // Sync with Rentora store
      switchUser({
        id: fallbackProfile.id,
        name: fallbackProfile.fullName,
        email: fallbackProfile.email,
        avatar: fallbackProfile.avatarUrl,
        role: fallbackProfile.role,
        bio: fallbackProfile.bio,
        phone: fallbackProfile.phone,
        identityVerified: fallbackProfile.identityVerified,
        emailVerified: fallbackProfile.emailVerified,
        phoneVerified: fallbackProfile.phoneVerified,
        stripeAccountId: fallbackProfile.stripeAccountId,
        rating: fallbackProfile.rating,
        reviewCount: fallbackProfile.reviewCount,
        createdAt: fallbackProfile.createdAt,
      });
    } catch (err) {
      console.warn('Profile fetch note:', err);
    }
  };

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        if (!isConfigured) {
          // Check local stored session fallback
          if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('rentora_supabase_demo_user');
            if (stored) {
              const parsed = JSON.parse(stored);
              setUser(parsed.user);
              setProfile(parsed.profile);
            }
          }
          setIsLoading(false);
          return;
        }

        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession();

        if (mounted) {
          setSession(initialSession);
          setUser(initialSession?.user || null);

          if (initialSession?.user) {
            await fetchProfile(initialSession.user);
          }
        }
      } catch (err) {
        console.warn('Auth initialization error:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    initializeAuth();

    // Listen to Supabase auth state changes
    if (isConfigured) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
        if (!mounted) return;

        setSession(currentSession);
        setUser(currentSession?.user || null);

        if (currentSession?.user) {
          await fetchProfile(currentSession.user);
        } else {
          setProfile(null);
        }
        setIsLoading(false);
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }
  }, [isConfigured, supabase]);

  // Sign In
  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      if (!isConfigured) {
        // Fallback for demo before live Supabase keys are pasted
        const mockUser: any = {
          id: `usr_${Date.now()}`,
          email,
          user_metadata: { full_name: email.split('@')[0], role: 'RENTER' },
          email_confirmed_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
        const mockProf: Profile = {
          id: mockUser.id,
          email,
          fullName: email.split('@')[0],
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
          role: 'RENTER',
          identityVerified: true,
          emailVerified: true,
          phoneVerified: false,
          rating: 5.0,
          reviewCount: 0,
          createdAt: new Date().toISOString(),
        };

        setUser(mockUser);
        setProfile(mockProf);
        localStorage.setItem(
          'rentora_supabase_demo_user',
          JSON.stringify({ user: mockUser, profile: mockProf })
        );
        fetchProfile(mockUser);
        setIsLoading(false);
        return { error: null };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setIsLoading(false);
        return { error };
      }

      if (data.user) {
        setUser(data.user);
        setSession(data.session);
        await fetchProfile(data.user);
      }

      setIsLoading(false);
      return { error: null };
    } catch (err: any) {
      setIsLoading(false);
      return { error: err };
    }
  };

  // Sign Up
  const signUp = async ({
    email,
    password,
    fullName,
    role,
    phone,
  }: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
    phone?: string;
  }) => {
    setIsLoading(true);
    try {
      if (!isConfigured) {
        // Fallback demo account
        const mockUser: any = {
          id: `usr_${Date.now()}`,
          email,
          user_metadata: { full_name: fullName, role, phone },
          email_confirmed_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
        const mockProf: Profile = {
          id: mockUser.id,
          email,
          fullName,
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
          role,
          phone: phone || null,
          identityVerified: true,
          emailVerified: true,
          phoneVerified: Boolean(phone),
          rating: 5.0,
          reviewCount: 0,
          createdAt: new Date().toISOString(),
        };

        setUser(mockUser);
        setProfile(mockProf);
        localStorage.setItem(
          'rentora_supabase_demo_user',
          JSON.stringify({ user: mockUser, profile: mockProf })
        );
        fetchProfile(mockUser);
        setIsLoading(false);
        return { error: null, needsVerification: false };
      }

      const redirectUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback`
          : undefined;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            role: role,
            phone: phone || null,
          },
        },
      });

      if (error) {
        setIsLoading(false);
        return { error };
      }

      // Check if email verification is pending
      const needsVerification = data.user && !data.session;

      if (data.user && data.session) {
        setUser(data.user);
        setSession(data.session);
        await fetchProfile(data.user);
      }

      setIsLoading(false);
      return { error: null, needsVerification: Boolean(needsVerification) };
    } catch (err: any) {
      setIsLoading(false);
      return { error: err };
    }
  };

  // Sign Out
  const signOut = async () => {
    try {
      if (isConfigured) {
        await supabase.auth.signOut();
      }
      setUser(null);
      setProfile(null);
      setSession(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rentora_supabase_demo_user');
      }
    } catch (err) {
      console.warn('Sign out error:', err);
    }
  };

  // Reset Password Request
  const resetPasswordForEmail = async (email: string) => {
    try {
      if (!isConfigured) {
        return { error: null };
      }

      const redirectUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/reset-password`
          : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      return { error };
    } catch (err) {
      return { error: err };
    }
  };

  // Update Password
  const updatePassword = async (password: string) => {
    try {
      if (!isConfigured) {
        return { error: null };
      }

      const { error } = await supabase.auth.updateUser({
        password,
      });

      return { error };
    } catch (err) {
      return { error: err };
    }
  };

  // Resend verification email
  const resendVerificationEmail = async (email: string) => {
    try {
      if (!isConfigured) return { error: null };

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });
      return { error };
    } catch (err) {
      return { error: err };
    }
  };

  const currentRole: UserRole = profile?.role || (user?.user_metadata?.role as UserRole) || 'RENTER';
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role: currentRole,
        session,
        isLoading,
        isAuthenticated,
        isConfigured,
        signIn,
        signUp,
        signOut,
        resetPasswordForEmail,
        updatePassword,
        resendVerificationEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
