import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import {
  AuthContext,
  type ProfileUpdateInput,
  type SignUpInput,
  type UserProfile,
  type UserRole,
} from '@/lib/authContext';

function buildMetadataProfile(user: User): UserProfile {
  const meta = (user.user_metadata || {}) as Record<string, string | undefined>;
  return {
    id: user.id,
    email: user.email || '',
    full_name: meta.full_name || '',
    phone: meta.phone || '',
    role: 'customer',
    address: meta.address || '',
    city: meta.city || '',
    state: meta.state || '',
    pincode: meta.pincode || '',
  };
}

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    (err.message || '').toLowerCase().includes('profiles')
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [schemaMissing, setSchemaMissing] = useState(false);

  const fetchProfileForUser = useCallback(async (authUser: User | null): Promise<UserProfile | null> => {
    if (!authUser) {
      setProfile(null);
      return null;
    }

    const fallback = buildMetadataProfile(authUser);

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, phone, role, address, city, state, pincode')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error) {
        if (isMissingTableError(error)) {
          setSchemaMissing(true);
        }
        setProfile(fallback);
        return fallback;
      }

      setSchemaMissing(false);

      if (!data) {
        // Attempt to insert default customer profile row if trigger hasn't run yet
        const { data: inserted } = await supabase
          .from('profiles')
          .upsert(
            {
              id: authUser.id,
              email: fallback.email,
              full_name: fallback.full_name || null,
              phone: fallback.phone || null,
              role: 'customer',
            },
            { onConflict: 'id' },
          )
          .select('id, email, full_name, phone, role, address, city, state, pincode')
          .maybeSingle();

        const resolved: UserProfile = inserted
          ? {
              id: inserted.id,
              email: inserted.email || fallback.email,
              full_name: inserted.full_name ?? fallback.full_name,
              phone: inserted.phone ?? fallback.phone,
              role: (inserted.role === 'admin' ? 'admin' : 'customer') as UserRole,
              address: inserted.address ?? fallback.address,
              city: inserted.city ?? fallback.city,
              state: inserted.state ?? fallback.state,
              pincode: inserted.pincode ?? fallback.pincode,
            }
          : fallback;

        setProfile(resolved);
        return resolved;
      }

      const resolved: UserProfile = {
        id: data.id,
        email: data.email || fallback.email,
        full_name: data.full_name ?? fallback.full_name,
        phone: data.phone ?? fallback.phone,
        role: (data.role === 'admin' ? 'admin' : 'customer') as UserRole,
        address: data.address ?? fallback.address,
        city: data.city ?? fallback.city,
        state: data.state ?? fallback.state,
        pincode: data.pincode ?? fallback.pincode,
      };
      setProfile(resolved);
      return resolved;
    } catch {
      setProfile(fallback);
      return fallback;
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return;
        const currentSession = data.session;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        await fetchProfileForUser(currentSession?.user ?? null);
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      void fetchProfileForUser(nextSession?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [fetchProfileForUser]);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { error: error.message, profile: null };
    }
    const loadedProfile = await fetchProfileForUser(data.user);
    return { error: null, profile: loadedProfile };
  };

  const signUp = async ({ email, password, fullName, phone }: SignUpInput) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone: (phone || '').trim(),
        },
      },
    });

    if (error) {
      return { error: error.message, needsEmailConfirm: false };
    }

    if (data.session && data.user) {
      await fetchProfileForUser(data.user);
      return { error: null, needsEmailConfirm: false };
    }

    return { error: null, needsEmailConfirm: true };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const resendConfirmation = async (targetEmail: string) => {
    const trimmed = targetEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      return { error: 'Please enter a valid email address first.' };
    }
    const emailRedirectTo = typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: trimmed,
      options: emailRedirectTo ? { emailRedirectTo } : undefined,
    });
    return { error: error ? error.message : null };
  };

  const updateProfile = async (updates: ProfileUpdateInput) => {
    if (!user) return { error: 'Please sign in first.' };

    const mergedMeta = {
      ...(user.user_metadata || {}),
      ...updates,
    };

    const { error: authErr } = await supabase.auth.updateUser({
      data: mergedMeta,
    });

    if (authErr) {
      return { error: authErr.message };
    }

    // Also persist to profiles table when available
    if (!schemaMissing) {
      const { error: dbErr } = await supabase
        .from('profiles')
        .update({
          full_name: updates.full_name ?? profile?.full_name ?? null,
          phone: updates.phone ?? profile?.phone ?? null,
          address: updates.address ?? profile?.address ?? null,
          city: updates.city ?? profile?.city ?? null,
          state: updates.state ?? profile?.state ?? null,
          pincode: updates.pincode ?? profile?.pincode ?? null,
        })
        .eq('id', user.id);

      if (dbErr && isMissingTableError(dbErr)) {
        setSchemaMissing(true);
      } else if (dbErr) {
        return { error: dbErr.message };
      }
    }

    await fetchProfileForUser({ ...user, user_metadata: mergedMeta });
    return { error: null };
  };

  const refreshProfile = async () => {
    const { data } = await supabase.auth.getUser();
    setUser(data.user ?? null);
    return fetchProfileForUser(data.user ?? null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isAdmin: profile?.role === 'admin',
        schemaMissing,
        signIn,
        signUp,
        signOut,
        resendConfirmation,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
