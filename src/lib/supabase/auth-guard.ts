import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  country: string;
  country_code: string;
  mobile: string;
  role: 'user' | 'admin';
  token_balance: number;
  held_tokens: number;
  created_at: string;
}

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/login');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, email, country, country_code, mobile, role, token_balance, held_tokens, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    console.error('[auth-guard] Failed to load profile for', user.email, ':', profileError.message, profileError.code);
  }

  return {
    supabase,
    user,
    profile: (profile as UserProfile | null) ?? null,
    profileError: profileError?.message ?? null,
  };
}

export async function requireAdmin() {
  const { supabase, user, profile } = await requireUser();
  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard?error=admin_required');
  }
  return { supabase, user, profile };
}

