-- TRUNCATE bypasses row-level security. Client roles must not be able to truncate
-- application tables, even where row policies otherwise restrict access.
REVOKE TRUNCATE ON TABLE
  public.framework_sections,
  public.quiz_questions,
  public.reader_annotations,
  public.section_quiz_attempts,
  public.user_section_progress
FROM anon, authenticated;

-- These administrative table privileges are not needed by the mobile client roles.
REVOKE REFERENCES, TRIGGER, MAINTAIN ON TABLE
  public.framework_sections,
  public.quiz_questions,
  public.reader_annotations,
  public.section_quiz_attempts,
  public.user_section_progress
FROM anon, authenticated;
