-- Phase 3 follow-up: prevent clients from forging authoritative completion/unlock state.
-- RLS remains enabled. Reads are still governed by own_progress_read.
-- Trusted server functions (using a narrowly controlled service role) must write progress.
begin;

drop policy if exists own_progress_insert on public.user_section_progress;
drop policy if exists own_progress_update on public.user_section_progress;

comment on table public.user_section_progress is
'Client-readable only under owner-scoped RLS. Writes are restricted to trusted server-side grading/progress functions; never accept unlock/completion flags from clients.';

commit;
