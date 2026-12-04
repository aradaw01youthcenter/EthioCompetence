-- Supabase RLS init-plan optimization: evaluate auth.uid() once per statement.
begin;
drop policy if exists own_attempts_read on public.section_quiz_attempts;
create policy own_attempts_read on public.section_quiz_attempts for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists own_progress_read on public.user_section_progress;
create policy own_progress_read on public.user_section_progress for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists own_annotations_read on public.reader_annotations;
create policy own_annotations_read on public.reader_annotations for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists own_annotations_insert on public.reader_annotations;
create policy own_annotations_insert on public.reader_annotations for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists own_annotations_update on public.reader_annotations;
create policy own_annotations_update on public.reader_annotations for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists own_annotations_delete on public.reader_annotations;
create policy own_annotations_delete on public.reader_annotations for delete to authenticated using ((select auth.uid())=user_id);
alter function public.submit_section_quiz_trusted(uuid,uuid,uuid,jsonb) set search_path=public,extensions,pg_temp;
commit;
