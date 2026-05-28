import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: 'serve-supabase-config',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const pathname = req.url?.split('?')[0] ?? '';
          if (req.method !== 'GET' || !pathname.endsWith('/api/supabase-config')) {
            next();
            return;
          }
          const env = loadEnv(mode, process.cwd(), '');
          const url = (
            env.VITE_SUPABASE_URL ||
            env.SUPABASE_URL ||
            ''
          ).trim();
          const anonKey = (
            env.VITE_SUPABASE_ANON_KEY ||
            env.SUPABASE_ANON_KEY ||
            ''
          ).trim();
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ url, anonKey }));
        });
      },
    },
  ],
}));
