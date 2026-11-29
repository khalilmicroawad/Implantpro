import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://mvzyhmxcokuogcvwbfmv.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12enlobXhjb2t1b2djdndiZm12Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzAxNzIsImV4cCI6MjExMTQ0NjE3Mn0.L8EPpvryOZOGKdfQiH6XvcKnh6bHpCGY7Tqht9Z9pps';

export const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_URL;

export const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
