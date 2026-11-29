import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://mvzyhmxcokuogcvwbfmv.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12enlobXhjb2t1b2djdndiZm12Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NzAxNzIsImV4cCI6MjExMTQ0NjE3Mn0.L8EPpvryOZOGKdfQiH6XvcKnh6bHpCGY7Tqht9Z9pps';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidHttpUrl(value: string): boolean {
  return /^https?:\/\/[a-z0-9.-]+/i.test(value.trim());
}

const rawEnvUrl = import.meta.env.VITE_SUPABASE_URL;
const rawEnvKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const hasEnvUrl = isNonEmptyString(rawEnvUrl);
const hasEnvKey = isNonEmptyString(rawEnvKey);

export interface SupabaseConfigStatus {
  hasEnvUrl: boolean;
  hasEnvKey: boolean;
  usingEnvVars: boolean;
  isValid: boolean;
  validationError?: string;
  configNote?: string;
  activeUrl: string;
}

let resolvedUrl = DEFAULT_SUPABASE_URL;
let resolvedKey = DEFAULT_SUPABASE_ANON_KEY;
let usingEnvVars = false;
let isValid = true;
let validationError: string | undefined;
let configNote: string | undefined;

if (hasEnvUrl && hasEnvKey) {
  const trimmedUrl = rawEnvUrl.trim();
  const trimmedKey = rawEnvKey.trim();
  if (!isValidHttpUrl(trimmedUrl)) {
    isValid = false;
    validationError = `Invalid VITE_SUPABASE_URL format: "${trimmedUrl}"`;
  } else {
    resolvedUrl = trimmedUrl;
    resolvedKey = trimmedKey;
    usingEnvVars = true;
    configNote = `Env: ${new URL(trimmedUrl).host}`;
  }
} else if (hasEnvUrl !== hasEnvKey) {
  isValid = false;
  validationError = !hasEnvUrl
    ? 'Missing VITE_SUPABASE_URL (non-empty string required when VITE_SUPABASE_ANON_KEY is set)'
    : 'Missing VITE_SUPABASE_ANON_KEY (non-empty string required when VITE_SUPABASE_URL is set)';
} else {
  // Neither VITE_SUPABASE_URL nor VITE_SUPABASE_ANON_KEY is set in import.meta.env
  if (!isNonEmptyString(DEFAULT_SUPABASE_URL) || !isNonEmptyString(DEFAULT_SUPABASE_ANON_KEY)) {
    isValid = false;
    validationError = 'Missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables';
  } else {
    resolvedUrl = DEFAULT_SUPABASE_URL;
    resolvedKey = DEFAULT_SUPABASE_ANON_KEY;
    usingEnvVars = false;
    configNote = 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY empty in env — using configured project URL';
  }
}

export const supabaseUrl = resolvedUrl;
export const supabaseAnonKey = resolvedKey;

export const supabaseConfig: SupabaseConfigStatus = {
  hasEnvUrl,
  hasEnvKey,
  usingEnvVars,
  isValid,
  validationError,
  configNote,
  activeUrl: resolvedUrl,
};

export const supabase: SupabaseClient = createClient(
  isValid ? resolvedUrl : 'https://invalid-config.supabase.co',
  isValid ? resolvedKey : 'invalid-anon-key',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
