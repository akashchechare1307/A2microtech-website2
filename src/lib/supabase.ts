import { createClient } from '@supabase/supabase-js';

// Public project URL & publishable key (browser-safe; database writes are protected by Postgres RLS).
// Hosting env vars (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) override these defaults when provided.
const DEFAULT_SUPABASE_URL = 'https://ylhagwbqfuiowghhdjfe.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_EBeYjd_qlUgfrA_VZ_4PAQ_0NJSQPPI';

const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const SUPABASE_URL = envUrl && envUrl.startsWith('https://') ? envUrl : DEFAULT_SUPABASE_URL;
const supabaseAnonKey = envKey || DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(SUPABASE_URL, supabaseAnonKey);
