'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createClient } from '@/lib/supabase/client';

export interface AuthProfile {
  id: string;
  full_name: string;
  email: string;
  country: string;
  country_code: string;
  mobile: string;
  role: 'user' | 'admin';
  token_balance: number;
  held_tokens: number;
}

interface AuthContextValue {
  profile: AuthProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  profile: null,
  loading: true,
  refreshProfile: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = () => {
    if (!supabaseRef.current) {
      supabaseRef.current = createClient();
    }
    return supabaseRef.current;
  };

  const loadForUser = useCallback(async (user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const supabase = getSupabase();
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, email, country, country_code, mobile, role, token_balance, held_tokens')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        setProfile(data as AuthProfile);
      } else {
        setProfile({
          id: user.id,
          full_name: String(user.user_metadata?.full_name || ''),
          email: user.email || '',
          country: String(user.user_metadata?.country || ''),
          country_code: String(user.user_metadata?.country_code || ''),
          mobile: String(user.user_metadata?.mobile || ''),
          role: 'user',
          token_balance: 0,
          held_tokens: 0,
        });
      }
    } catch {
      // Keep existing profile on transient network hiccup instead of flashing logged-out UI
      setProfile((prev) => prev ?? {
        id: user.id,
        full_name: String(user.user_metadata?.full_name || ''),
        email: user.email || '',
        country: String(user.user_metadata?.country || ''),
        country_code: String(user.user_metadata?.country_code || ''),
        mobile: String(user.user_metadata?.mobile || ''),
        role: 'user',
        token_balance: 0,
        held_tokens: 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    await loadForUser(session?.user ?? null);
  }, [loadForUser]);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  useEffect(() => {
    let mounted = true;
    const supabase = getSupabase();

    // Instant cookie read first so avatar persists with zero flicker
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      loadForUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      loadForUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadForUser]);

  return (
    <AuthContext.Provider value={{ profile, loading, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

