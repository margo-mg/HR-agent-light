export type RuntimeSupabaseLoadStatus =
  | 'idle'
  | 'loaded'
  | 'http_error'
  | 'empty_response'
  | 'bad_json'
  | 'fetch_failed';

const KEY = '__HR_SUPABASE_LOAD_STATUS';

export function setRuntimeSupabaseLoadStatus(s: RuntimeSupabaseLoadStatus): void {
  (globalThis as unknown as Record<string, RuntimeSupabaseLoadStatus>)[KEY] = s;
}

export function getRuntimeSupabaseLoadStatus(): RuntimeSupabaseLoadStatus {
  const v = (globalThis as unknown as Record<string, RuntimeSupabaseLoadStatus | undefined>)[KEY];
  return v ?? 'idle';
}
