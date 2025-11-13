import { getSupabaseClient } from './supabaseClient';
import { Session } from '@supabase/supabase-js'; // Import Session type

export interface AuthResult {
  success: boolean;
  error?: string;
  session: Session | null; // Use Session | null for session
}

export const authService = {
  getSession: async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session ?? null;
  },

  signInWithPassword: async (email: string, password: string): Promise<AuthResult> => {
    const supabase = getSupabaseClient();
    if (!supabase) return { success: false, error: 'Supabase not initialized', session: null };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: error.message, session: null };
    return { success: true, session: data.session };
  },

  signOut: async (): Promise<void> => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
  },
};


