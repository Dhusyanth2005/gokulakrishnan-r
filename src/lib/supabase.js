import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const DEFAULT_ADMIN_KEY = import.meta.env.VITE_ADMIN_KEY || "physio-admin-2026";
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const clientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, clientOptions)
  : null;

export function createAdminClient(adminKey) {
  if (!isSupabaseConfigured) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    ...clientOptions,
    global: {
      headers: {
        "x-admin-key": adminKey,
      },
    },
  });
}
