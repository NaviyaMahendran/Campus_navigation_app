import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../config/mapConfig';

let supabaseClient: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  try {
    if (!supabaseClient && SUPABASE_CONFIG.URL && SUPABASE_CONFIG.ANON_KEY) {
      supabaseClient = createClient(SUPABASE_CONFIG.URL, SUPABASE_CONFIG.ANON_KEY);
    }
    return supabaseClient;
  } catch {
    return null;
  }
};


