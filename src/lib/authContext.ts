import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface ProfileUpdateInput {
  full_name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  schemaMissing: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null; profile: UserProfile | null }>;
  signUp: (
    input: SignUpInput,
  ) => Promise<{ error: string | null; needsEmailConfirm: boolean }>;
  signOut: () => Promise<void>;
  resendConfirmation: (email: string) => Promise<{ error: string | null }>;
  updateProfile: (
    updates: ProfileUpdateInput,
  ) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<UserProfile | null>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
