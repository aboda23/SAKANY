import { createClient } from '@supabase/supabase-js';
import { demoClient } from './demoClient';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
);

const realClient = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Uses the real Supabase backend whenever `.env` credentials are configured.
 * Falls back to the local preview adapter (`demoClient`) ONLY when unconfigured
 * so the user can test student / owner / admin flows and preview units locally.
 */
export const supabase = (realClient ?? demoClient) as unknown as ReturnType<
  typeof createClient<any>
>;

export const DEFAULT_WHATSAPP_NUMBER =
  (import.meta.env.VITE_DEFAULT_WHATSAPP_NUMBER as string | undefined) || '201000000000';
