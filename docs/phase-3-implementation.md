# Phase 3 — Study Engine (Android-first)

This branch adds a reviewable foundation for the framework catalog, answer-key isolation, learner progress and annotation anchoring. The original single-file HTML baseline is untouched.

## Included
- Versioned framework-section and competency catalog tables.
- Separate client-readable quiz prompts from private answer-key records.
- RLS for published catalog and owner-scoped progress/annotations/attempt reads.
- TypeScript helpers for the exclusive >70% pass threshold, offline progress merge, and annotation excerpt relocation.

## Security boundary
There is intentionally no client write policy for quiz attempts and no client policy for answer keys. A trusted Supabase Edge Function/API must authenticate the user, select the attempt's question IDs, validate selected choices against private answer keys, compute score server-side, append an attempt, and set unlocks transactionally. Do not accept client-supplied score, pass flag, entitlement, or unlock state. Add rate limiting and idempotency before production.

## Offline policy
Cache only published framework data and prompt/choice payloads in SQLite. Queue progress and annotation mutations locally. Merge completed block IDs as a set; use latest timestamp for reading position; preserve concurrent note edits as conflicts rather than silently dropping content. Offline quiz results remain provisional until trusted verification.

## Verification required
1. Review migration against existing schema and roles before applying.
2. Implement and test server grading/unlock endpoint.
3. Add durable SQLite sync queue, retries/backoff and connectivity handling.
4. Test cross-user RLS denial, answer-key access denial, 70% fail versus 80% pass, duplicate submissions, offline reconnect, duplicate excerpts and changed content hashes.
5. Run lint, typecheck, unit tests and Android EAS build; record real CI outcomes.

## Honest status
Foundation files are committed to this feature branch. This is not an end-to-end runnable Android app yet: inspected root paths did not reveal README, package.json, app.json or app.config.ts; no Supabase migration has been applied and no Android build has run. Do not merge until integration and CI verification are complete.


## Post-merge security follow-up (2026-12-04)
- Migration `202612040002_lock_progress_client_writes.sql` drops authenticated client INSERT/UPDATE policies on `user_section_progress`. Learners can still read their own progress; clients cannot forge `quiz_unlocked`, `section_completed`, or completion block state through direct table writes.
- Trusted server-side functions must own progress writes and unlock decisions. Keep service-role credentials server-only; do not expose them in mobile bundles.
- This migration is additive and uses `DROP POLICY IF EXISTS`; review migration history/schema and apply it once through the normal Supabase migration pipeline. It has not been applied to a live project by this change.
- Still required: implement authenticated, rate-limited, idempotent server grading/submission and transactional unlock; add cross-user/RLS integration tests and Android build CI. This follow-up closes the direct client-write path but is not a complete grading backend.


## Trusted grading implementation branch
- Added Supabase Edge Function `submit-section-quiz`: validates the bearer session, derives the learner identity from Supabase Auth (never request body), and calls a privileged database RPC.
- Added a transactionally scored RPC: validates published section, active question membership and submitted choice IDs against prompt choices; compares selections to private answer-key IDs; computes score server-side with strict `>70%`; writes attempt and pass progress atomically.
- Submission UUID is unique per learner and payload-hash checked; advisory locking serializes submissions per learner to make duplicate handling and rolling 10-minute limit robust under concurrent requests. Limit: 8 new submissions per 10 minutes; exact replay is idempotent.
- Edge Function uses service-role credentials only in server environment and does not return answer keys or raw database errors. Deploy the function with JWT verification enabled; keep `SUPABASE_SERVICE_ROLE_KEY` exclusively in Supabase function secrets.
- This branch is source-reviewed only. No Supabase CLI/runtime/database is connected here, so SQL compilation, Edge Function deploy, integration tests, live RLS verification and Android build remain **unverified**. Before production, run migration in staging, test string and array choice representations, and validate question choice JSON against actual imported framework data.


## Backend hardening and staging verification (2026-12-04)
- Added strict Edge Function request validation: 16 KiB cap, 3–5 UUID-keyed question responses, choice ID bounds, no whitespace-padded IDs, POST-only, no-store responses, and origin allowlist via `ALLOWED_ORIGINS` (no permissive wildcard). Supabase function JWT gateway verification is enabled.
- Deployed `submit-section-quiz` to the dedicated staging project; Supabase reports ACTIVE, version 1, `verify_jwt=true`. Function bundle contains local validation module. Live HTTP/JWT invocation has not been verified from this environment because outbound DNS to the project endpoint is unavailable; check gateway logs or invoke from a connected client before production.
- Grading RPC normalization now supports JSON choice entries as strings, `{id}`, or `{choice_id}`, for choices and answer keys; selected multi-choice arrays accept string/object IDs. It rejects invalid/missing key IDs and IDs outside the prompt's choices.
- Staging SQL tests (transaction rollback) passed for mixed JSON representations, 100% grading, 60% fail, idempotent replay, altered payload under same idempotency key rejection, eight submissions/10 minutes then ninth throttled, progress persistence, and invalid choice rejection.
- Simulated authenticated JWT claims and SET ROLE test verified owner-only attempt/progress visibility and no SELECT privilege on answer keys. This also exposed missing explicit PostgREST table grants; added scoped grants migration. No client write grants were added for attempts/progress.
- Added Deno CI unit tests for request shape and exclusive >70% threshold, plus Deno type-check. GitHub Actions run is pending verification. Local Deno runtime unavailable here.
- Root repository still lacks package.json/app.json/Expo config; Android application build and CI are not yet meaningful until the mobile scaffold is created. Do not represent the repository as an end-to-end Android app yet.
