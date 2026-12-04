create extension if not exists pgcrypto;

create table if not exists public.framework_sections (id uuid primary key default gen_random_uuid(), framework_version text not null, section_code text not null, title_am text not null, title_en text, content_blocks jsonb not null default '[]'::jsonb, sort_order integer not null, content_hash text not null, published boolean not null default false, created_at timestamptz not null default now(), unique(framework_version,section_code));
create table if not exists public.competency_items (id uuid primary key default gen_random_uuid(), section_id uuid not null references public.framework_sections(id) on delete cascade, item_code text not null, title_am text not null, title_en text, description_am text, description_en text, sort_order integer not null, unique(section_id,item_code));
create table if not exists public.quiz_questions (id uuid primary key default gen_random_uuid(), section_id uuid not null references public.framework_sections(id) on delete cascade, question_am text not null, question_en text, choices jsonb not null, explanation_am text, explanation_en text, difficulty smallint not null default 1 check(difficulty between 1 and 3), active boolean not null default true, created_at timestamptz not null default now());
create table if not exists public.quiz_answer_keys (question_id uuid primary key references public.quiz_questions(id) on delete cascade, correct_choice_ids jsonb not null, updated_at timestamptz not null default now());
create table if not exists public.section_quiz_attempts (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, section_id uuid not null references public.framework_sections(id), question_ids uuid[] not null, answers jsonb not null, correct_count integer not null check(correct_count>=0), total_questions integer not null check(total_questions>0), score_percent numeric(5,2) not null check(score_percent between 0 and 100), passed boolean not null, submitted_at timestamptz not null default now());
create table if not exists public.user_section_progress (user_id uuid not null references auth.users(id) on delete cascade, section_id uuid not null references public.framework_sections(id) on delete cascade, last_block_id text, completed_blocks jsonb not null default '[]'::jsonb, quiz_unlocked boolean not null default false, section_completed boolean not null default false, updated_at timestamptz not null default now(), primary key(user_id,section_id));
create table if not exists public.reader_annotations (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, section_id uuid not null references public.framework_sections(id) on delete cascade, block_id text not null, anchor_start integer check(anchor_start is null or anchor_start>=0), anchor_end integer check(anchor_end is null or anchor_end>=0), selected_text text, source_text_hash text, note text, color text not null default 'gold', updated_at timestamptz not null default now(), check(anchor_end is null or anchor_start is null or anchor_end>=anchor_start));

alter table public.framework_sections enable row level security;
alter table public.competency_items enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_answer_keys enable row level security;
alter table public.section_quiz_attempts enable row level security;
alter table public.user_section_progress enable row level security;
alter table public.reader_annotations enable row level security;
create policy published_sections_read on public.framework_sections for select to anon,authenticated using(published);
create policy published_items_read on public.competency_items for select to anon,authenticated using(exists(select 1 from public.framework_sections s where s.id=section_id and s.published));
create policy published_prompts_read on public.quiz_questions for select to authenticated using(active and exists(select 1 from public.framework_sections s where s.id=section_id and s.published));
create policy own_attempts_read on public.section_quiz_attempts for select to authenticated using(auth.uid()=user_id);
create policy own_progress_read on public.user_section_progress for select to authenticated using(auth.uid()=user_id);
create policy own_progress_insert on public.user_section_progress for insert to authenticated with check(auth.uid()=user_id);
create policy own_progress_update on public.user_section_progress for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy own_annotations_read on public.reader_annotations for select to authenticated using(auth.uid()=user_id);
create policy own_annotations_insert on public.reader_annotations for insert to authenticated with check(auth.uid()=user_id);
create policy own_annotations_update on public.reader_annotations for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy own_annotations_delete on public.reader_annotations for delete to authenticated using(auth.uid()=user_id);
-- Intentionally no client policy on answer keys or attempt writes. Trusted server grading is required.