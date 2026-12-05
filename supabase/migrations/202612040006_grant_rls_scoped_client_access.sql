-- Explicit grants are required in addition to RLS policies for PostgREST access.
grant select on public.framework_sections, public.competency_items to anon, authenticated;
grant select on public.quiz_questions to authenticated;
grant select on public.section_quiz_attempts, public.user_section_progress to authenticated;
grant select, insert, update, delete on public.reader_annotations to authenticated;
-- Deliberately do not grant client access to answer keys or client writes to attempts/progress.
