import { createClient } from '@supabase/supabase-js';

const FALLBACK_SUPABASE_URL = 'https://mvzyhmxcokuogcvwbfmv.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12enlobXhjb2t1b2djdndiZm12Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzAxNzIsImV4cCI6MjExMTQ0NjE3Mn0.L8EPpvryOZOGKdfQiH6XvcKnh6bHpCGY7Tqht9Z9pps';

const envUrl =
  typeof import.meta.env.VITE_SUPABASE_URL === 'string'
    ? import.meta.env.VITE_SUPABASE_URL.trim()
    : '';

const envKey =
  typeof import.meta.env.VITE_SUPABASE_ANON_KEY === 'string'
    ? import.meta.env.VITE_SUPABASE_ANON_KEY.trim()
    : '';

export const SUPABASE_URL = (envUrl || FALLBACK_SUPABASE_URL).trim();
export const SUPABASE_ANON_KEY = (envKey || FALLBACK_SUPABASE_ANON_KEY).trim();

export const supabaseUrl = SUPABASE_URL;
export const supabaseAnonKey = SUPABASE_ANON_KEY;

export const supabaseConfig = {
  usingEnvVars: Boolean(envUrl && envKey),
  isValid: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
  activeUrl: SUPABASE_URL,
  configNote:
    envUrl && envKey
      ? `Using env: ${SUPABASE_URL}`
      : `Using fallback credentials: ${SUPABASE_URL}`,
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
