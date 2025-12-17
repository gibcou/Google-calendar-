Project: Google Calendar Clone

Repository Path: /Users/gibsoncoutley/Desktop/tatters-2
Deployment: https://traetatters-230gg.vercel.app

Access Instructions:
- Open the deployment URL to view the live app.
- Supabase project: https://fqoalfxvatanszmvyxus.supabase.co (Auth providers and DB)
- Environment variables required:
  - VITE_SUPABASE_URL=https://fqoalfxvatanszmvyxus.supabase.co
  - VITE_SUPABASE_ANON_KEY=<project anon key>

Notes:
- OAuth providers (Google/Apple) must be enabled in Supabase; callbacks use https://fqoalfxvatanszmvyxus.supabase.co/auth/v1/callback.
- Invite as collaborator via Vercel project settings for deployment access, and Supabase project settings for DB access.
