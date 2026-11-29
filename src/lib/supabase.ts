import { createClient } from '@supabase/supabase-js';

const FALLBACK_SUPABASE_URL = 'https://mvzyhmxcokuogcvwbfmv.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12enlobXhjb2t1b2djdndiZm12Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzAxNzIsImV4cCI6MjExMTQ0NjE3Mn0.L8EPpvryOZOGKdfQiH6XvcKnh6bHpCGY7Tqht9Z9pps';

function sanitizeSupabaseUrl(raw: unknown): string {
  let val = typeof raw === 'string' ? raw.trim() : '';
  if (!val) return '';
  val = val.replace(/^[\["']+|[\]"']+$/g, '').trim();
  val = val.replace(/[\s\r\n]+/g, '');
  if (!val) return '';
  if (/^http:\/\//i.test(val)) {
    val = val.replace(/^http:\/\//i, 'https://');
  } else if (!/^https:\/\//i.test(val)) {
    val = `https://${val}`;
  }
  return val.replace(/\/+$/, '');
}

function sanitizeAnonKey(raw: unknown): string {
  const val = typeof raw === 'string' ? raw.trim() : '';
  if (!val) return '';
  return val.replace(/^[\["']+|[\]"']+$/g, '').replace(/[\s\r\n]+/g, '');
}

const envUrl = sanitizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
const envKey = sanitizeAnonKey(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const SUPABASE_URL = sanitizeSupabaseUrl(envUrl || FALLBACK_SUPABASE_URL);
export const SUPABASE_ANON_KEY = sanitizeAnonKey(envKey || FALLBACK_SUPABASE_ANON_KEY);

export const supabaseUrl = SUPABASE_URL;
export const supabaseAnonKey = SUPABASE_ANON_KEY;

export const supabaseConfig = {
  usingEnvVars: Boolean(envUrl && envKey),
  isValid: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
  activeUrl: SUPABASE_URL,
  configNote:
    envUrl && envKey
      ? `Env: ${SUPABASE_URL}`
      : `Default: ${SUPABASE_URL}`,
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
