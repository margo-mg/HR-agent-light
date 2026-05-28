import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { getSupabaseConfigRequestUrl } from './lib/supabaseConfigUrl';
import {
  setRuntimeSupabaseLoadStatus,
  type RuntimeSupabaseLoadStatus,
} from './lib/runtimeSupabaseStatus';

async function loadRuntimeSupabaseConfig(): Promise<void> {
  const mark = (s: RuntimeSupabaseLoadStatus) => setRuntimeSupabaseLoadStatus(s);
  try {
    const res = await fetch(getSupabaseConfigRequestUrl(), { cache: 'no-store' });
    if (!res.ok) {
      mark('http_error');
      return;
    }
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      mark('bad_json');
      return;
    }
    const data = (await res.json()) as { url?: string; anonKey?: string };
    const url = data.url?.trim();
    const anonKey = data.anonKey?.trim();
    if (url && anonKey) {
      (
        globalThis as unknown as {
          __HR_SUPABASE__?: { url: string; anonKey: string };
        }
      ).__HR_SUPABASE__ = { url, anonKey };
      mark('loaded');
      return;
    }
    mark('empty_response');
  } catch {
    mark('fetch_failed');
  }
}

async function main() {
  await loadRuntimeSupabaseConfig();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void main();
