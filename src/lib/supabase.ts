import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

function runtimeConfig(): { url: string; anonKey: string } | null {
  const w = globalThis as unknown as {
    __HR_SUPABASE__?: { url?: string; anonKey?: string };
  };
  const url = w.__HR_SUPABASE__?.url?.trim();
  const anonKey = w.__HR_SUPABASE__?.anonKey?.trim();
  if (url && anonKey) return { url, anonKey };
  const fromViteUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const fromViteKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (fromViteUrl && fromViteKey) return { url: fromViteUrl, anonKey: fromViteKey };
  return null;
}

export function isSupabaseConfigured(): boolean {
  return runtimeConfig() !== null;
}

export function getSupabase(): SupabaseClient | null {
  const cfg = runtimeConfig();
  if (!cfg) return null;
  if (!client) {
    client = createClient(cfg.url, cfg.anonKey);
  }
  return client;
}
