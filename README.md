# RGPVERSE — RGPV Question Paper Repository

A production-grade, Neo-Brutalist academic repository for **Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal** students to browse, search, preview, and contribute Mid-Semester 1 & Mid-Semester 2 question papers without creating an account.

## Architecture & Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, Sonner, TanStack Table
- **Backend:** Next.js Server Actions & Route Handlers (`src/app/api/*`)
- **Database & Storage:** Supabase PostgreSQL (RLS enabled) + Supabase Storage (`contributions-private` & `question-papers-public`)
- **Auth:** Supabase Auth (Administrator-only; no student registration/login)
- **Deployment:** Vercel + Supabase

## Academic Navigation Hierarchy

`YEAR → BRANCH → SEMESTER → MID SEM 1 / MID SEM 2 → SUBJECTS → QUESTION PAPERS`

All branch, semester, scheme, and subject mappings are database-driven and seeded from `supabase/seed.sql`, preserving:
- Common Year 1 Sets A & B (with newer branches marked `pending_verification` until confirmed)
- Separate AIML Semester 4 schemes (`AIML-SEM4-AL` and `AIML-SEM4-2024`)
- Semester 5 Departmental & Open Elective options
- Pending verification states for unverified mappings (Semesters 6–8, ECACT Sem 4, Mechanical Sem 4)

---

## 1. Local Development Setup

### Frontend-Only Mode (No Supabase Required)
The frontend runs immediately out of the box using the separated mock data layer (`src/lib/mock/data.ts`) and sample preview PDF (`public/sample-paper.pdf`):

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to use the full progressive selection flow (**Year → Branch → Semester → Mid Sem 1 / Mid Sem 2 → Subject → Question Papers**), PDF preview/download modal, and `/contribute` mock submission flow.

### Prerequisites for Full Backend Mode (Later)
- Node.js 20+ (tested on Node 24)
- A Supabase project ([supabase.com](https://supabase.com))

### Connect Supabase (Optional During Frontend Development)
```bash
cp .env.example .env.local
```

Fill in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-or-secret-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Note on Supabase Key Conventions:** Both legacy (`anon` / `service_role`) and newer (`sb_publishable_...` / `sb_secret_...`) Supabase keys are supported by `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components.

---

## 2. Database & Storage Setup (Supabase)

Open your Supabase project's **SQL Editor** and run the following files in order:

1. [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql) — Creates all 11 tables, indexes, constraints, and triggers.
2. [`supabase/migrations/0002_rls_and_storage.sql`](supabase/migrations/0002_rls_and_storage.sql) — Enables Row Level Security (RLS), admin helper functions, and creates `contributions-private` and `question-papers-public` buckets.
3. [`supabase/seed.sql`](supabase/seed.sql) — Seeds the 4 academic years, 8 semesters, 10 RGPV branches, exam types, versioned schemes, and verified theory subjects.

---

## 3. Administrator Account Setup

Public admin registration is intentionally disabled. To create your first administrator:

1. In Supabase Dashboard → **Authentication → Users**, click **Add User** and create an account with email & password. Copy the user's UUID.
2. Run this SQL in the Supabase SQL Editor (replacing the UUID, email, and name):
```sql
INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
VALUES (
  'YOUR-AUTH-USER-UUID-HERE',
  'admin@yourdomain.com',
  'RGPVERSE Admin',
  'super_admin',
  true
);
```
3. Sign in at `/admin/login`.

---

## 4. Running Locally & Testing

```bash
# Development server
npm run dev

# Run automated unit tests
npm test

# Production build check
npm run build
```

---

## 5. Vercel Deployment & Custom Domain

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** ([vercel.com](https://vercel.com)).
3. Add the environment variables from `.env.example` in Vercel **Project Settings → Environment Variables** (set `NEXT_PUBLIC_SITE_URL` to your production domain).
4. Deploy.
5. To attach a custom domain:
   - Go to **Project Settings → Domains** in Vercel and add your domain (e.g., `rgpverse.in`).
   - Update your DNS records (`A` record to `76.76.21.21` or `CNAME` to `cname.vercel-dns.com`) as instructed by Vercel.
   - Add the production domain to Supabase **Authentication → URL Configuration → Site URL**.
