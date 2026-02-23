import { createClient } from '@supabase/supabase-js';

// ============================================================================
// BUG-PROOFING: Environment Variable Check
// ============================================================================
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables.");
}

// Export the single instance of our database connection
export const supabase = createClient(supabaseUrl, supabaseAnonKey);