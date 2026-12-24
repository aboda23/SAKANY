import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { GenderType, Profile } from '../types/database';
import { translateAuthOrDbError } from '../lib/formatters';

interface SignUpPayload {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  gender: GenderType;
  role: 'student' | 'owner'; // Strictly only public roles
}

interface AuthResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isConfigured: boolean;
  isPreviewMode: boolean;
  isStudent: boolean;
  isOwner: boolean;
  isSuperAdmin: boolean;
  isSuspended: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (payload: SignUpPayload) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Failed to fetch profile:', error.message);
      return null;
    }
    return data as Profile | null;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user?.id) {
      setProfile(null);
      return;
    }
    const fetched = await fetchProfile(user.id);
    setProfile(fetched);
  }, [fetchProfile, user?.id]);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        setSession(initialSession);
        setUser(initialSession?.user ?? null);

        if (initialSession?.user) {
          const fetched = await fetchProfile(initialSession.user.id);
          if (mounted) setProfile(fetched);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user ?? null);

      if (newSession?.user) {
        const fetched = await fetchProfile(newSession.user.id);
        if (mounted) setProfile(fetched);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error: translateAuthOrDbError(error) };
      }

      if (data.user) {
        const fetched = await fetchProfile(data.user.id);
        if (fetched && fetched.account_status !== 'active') {
          await supabase.auth.signOut();
          return {
            error:
              fetched.account_status === 'suspended'
                ? 'هذا الحساب موقوف مؤقتًا. يرجى التواصل مع إدارة سكني.'
                : 'هذا الحساب معطّل. يرجى التواصل مع إدارة سكني.',
          };
        }
        setProfile(fetched);
      }

      return { error: null };
    },
    [fetchProfile]
  );

  const signUp = useCallback(
    async (payload: SignUpPayload): Promise<AuthResult> => {
      // Security safeguard: never send any role other than 'student' or 'owner'
      const safeRole = payload.role === 'owner' ? 'owner' : 'student';

      const { data, error } = await supabase.auth.signUp({
        email: payload.email.trim(),
        password: payload.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: payload.full_name.trim(),
            phone: payload.phone.trim(),
            gender: payload.gender,
            role: safeRole,
          },
        },
      });

      if (error) {
        return { error: translateAuthOrDbError(error) };
      }

      const needsEmailConfirmation = Boolean(data.user && !data.session);
      if (data.session?.user) {
        const fetched = await fetchProfile(data.session.user.id);
        setProfile(fetched);
      }

      return { error: null, needsEmailConfirmation };
    },
    [fetchProfile]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const value: AuthContextValue = {
    session,
    user,
    profile,
    loading,
    isConfigured: true,
    isPreviewMode: !isSupabaseConfigured,
    isStudent: profile?.role === 'student',
    isOwner: profile?.role === 'owner',
    isSuperAdmin: profile?.role === 'super_admin',
    isSuspended: Boolean(profile && profile.account_status !== 'active'),
    signIn,
    signUp,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
