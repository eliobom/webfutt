import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://pxiyxxqcogfmvdkxzzdn.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4aXl4eHFjb2dmbXZka3h6emRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI0MTM5ODgsImV4cCI6MjA4Nzk4OTk4OH0.t9eMuc81Kvz3NWMCB37DWi6G0Xgvm0vfk9kY58k1Pkw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Service role client for admin operations (bypasses RLS)
export const supabaseAdmin = createClient(
  supabaseUrl,
  import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4aXl4eHFjb2dmbXZka3h6emRuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjQxMzk4OCwiZXhwIjoyMDg3OTg5OTg4fQ.UfSGWWHxOw8MblPilvv0R68widVexCXqrl5O72QVSuo',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);
