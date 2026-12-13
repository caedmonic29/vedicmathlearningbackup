import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://lcuzkzekdsggdsgapijf.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_tQtAx1gjZCXHakQ2aGcvAQ_itj19AnF";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Secondary non-persisting client for creating student accounts without logging out active Admin
export const createAdminAuthClient = () => {
  if (!isSupabaseConfigured) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
};

if (!isSupabaseConfigured) {
  console.warn(
    "Supabase environment variables are missing. The app is running in offline/local-sync mode."
  );
}