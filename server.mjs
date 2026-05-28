import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

function supabaseEnvPair() {
  const url = (
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    ''
  ).trim();
  const anonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  return { url, anonKey };
}

app.use((req, res, next) => {
  if (req.method !== 'GET') {
    next();
    return;
  }
  if (!/\/api\/supabase-config\/?$/.test(req.path)) {
    next();
    return;
  }
  const { url, anonKey } = supabaseEnvPair();
  res.json({ url, anonKey });
  return;
});

app.use(express.static(distDir));

app.use((req, res, next) => {
  if (req.method !== 'GET' || /\/api\/supabase-config\/?$/.test(req.path)) {
    next();
    return;
  }
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) next(err);
  });
});

app.listen(PORT, () => {
  const { url, anonKey } = supabaseEnvPair();
  console.log(
    `[hr-recruiter] listening on ${PORT} | supabase env: ${url && anonKey ? 'ok' : 'MISSING (нужны VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY или SUPABASE_URL и SUPABASE_ANON_KEY)'}`,
  );
});
