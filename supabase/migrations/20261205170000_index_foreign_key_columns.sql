-- Cover foreign-key columns that are not already the leading columns of an index.
-- Additive performance-only migration; no row or policy semantics are changed.
create index if not exists quiz_questions_section_id_idx on public.quiz_questions (section_id);
create index if not exists reader_annotations_section_id_idx on public.reader_annotations (section_id);
create index if not exists reader_annotations_user_id_idx on public.reader_annotations (user_id);
create index if not exists section_quiz_attempts_section_id_idx on public.section_quiz_attempts (section_id);
create index if not exists user_section_progress_section_id_idx on public.user_section_progress (section_id);
