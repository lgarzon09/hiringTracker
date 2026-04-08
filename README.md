# Hiring Tracker

A candidate tracking and AI-powered interview management tool. Built for managing hiring pipelines, centralizing candidate information, and leveraging an AI agent to assist with interviews.

## Features

- **Kanban Pipeline** — Drag-and-drop candidates between stages: To Interview → Interviewed → Good Fit → Bad Fit → Hired
- **Candidate Profiles** — Store name, email, phone, LinkedIn, and assign to positions
- **Notes** — Add timestamped notes to any candidate profile
- **CV Upload** — Upload and view PDF resumes directly in the app
- **Positions** — Define roles with descriptions and requirements
- **AI Interview Agent** — Chat interface that connects to a webhook agent to generate interview questions, receive candidate answers, and evaluate fit

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router, TypeScript)
- [Supabase](https://supabase.com/) (Database + Storage)
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- [@dnd-kit](https://dndkit.com/) (Kanban drag-and-drop)

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project
- An AI agent webhook endpoint

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
AGENT_WEBHOOK_URL=your_webhook_url
```

### Database Setup

Run the following SQL in your Supabase SQL editor:

```sql
create table public.positions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  requirements text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  position_id uuid references public.positions(id) on delete set null,
  name text not null,
  email text,
  phone text,
  linkedin_url text,
  cv_url text,
  stage text not null default 'to_interview'
    check (stage in ('to_interview', 'interviewed', 'good_fit', 'bad_fit', 'hired')),
  stage_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,
  verdict text check (verdict in ('good_fit', 'bad_fit', null)),
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Storage bucket for CVs
insert into storage.buckets (id, name, public) values ('cvs', 'cvs', true);
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage

1. **Create a Position** at `/positions` with the role title, description, and requirements
2. **Add Candidates** at `/candidates` or `/pipeline` and assign them to a position
3. **Manage the pipeline** at `/pipeline` by dragging candidates between stages
4. **Open a candidate profile** to add notes, upload a CV, or edit their info
5. **Start an AI Interview** from the candidate profile — the agent generates questions based on the role, you input candidate answers, and the agent evaluates fit
