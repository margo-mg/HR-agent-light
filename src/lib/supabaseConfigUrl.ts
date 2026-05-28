/** Полный URL для GET /api/supabase-config с учётом Vite base и пути страницы. */
export function getSupabaseConfigRequestUrl(): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const path = `${base}/api/supabase-config`.replace(/\/{2,}/g, '/');
  return new URL(path, window.location.origin).href;
}
