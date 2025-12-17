# Google Calendar Clone

A full-featured calendar app built with React + TypeScript + Vite, Tailwind, Supabase Auth/DB, and Vercel deployment.

## Setup

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Create a `.env` from `.env.example` and fill with your Supabase project values:

```
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

`.env` is ignored via `.gitignore` — do not commit secrets.

## Deploy

Deploy to Vercel. Set environment variables in Vercel to match your local `.env`.

## Features
- Month/Week/Day/Year views
- Event CRUD, recurrence, reminders
- Auth: email/password, magic link, Google, Apple, phone OTP
- Sharing-ready schema with RLS
