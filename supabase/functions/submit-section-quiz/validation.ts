export const MAX_BODY_BYTES = 16 * 1024;
export const MAX_ANSWERS = 5;
export const MIN_ANSWERS = 3;
export const MAX_CHOICE_IDS_PER_QUESTION = 8;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type SubmissionPayload = {
  section_id: string;
  submission_id: string;
  answers: Record<string, string | string[]>;
};

export function validateSubmission(value: unknown): value is SubmissionPayload {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const p = value as Record<string, unknown>;
  if (typeof p.section_id !== "string" || !UUID.test(p.section_id)) return false;
  if (typeof p.submission_id !== "string" || !UUID.test(p.submission_id)) return false;
  if (!p.answers || typeof p.answers !== "object" || Array.isArray(p.answers)) return false;
  const entries = Object.entries(p.answers as Record<string, unknown>);
  if (entries.length < MIN_ANSWERS || entries.length > MAX_ANSWERS) return false;
  for (const [questionId, selected] of entries) {
    if (!UUID.test(questionId)) return false;
    const choices = typeof selected === "string" ? [selected] : selected;
    if (!Array.isArray(choices) || choices.length < 1 || choices.length > MAX_CHOICE_IDS_PER_QUESTION) return false;
    if (choices.some((id) => typeof id !== "string" || id.length < 1 || id.length > 128 || id.trim() !== id)) return false;
  }
  return true;
}
