# Electroverse — Phase 7.3.1: Learning Progress Database Foundation

This document defines how Phase 7.3.2 will connect Electroverse's existing Learning Centre identifiers to the PostgreSQL schema in [`supabase/migrations/202612230001_learning_progress_foundation.sql`](../supabase/migrations/202612230001_learning_progress_foundation.sql).

> **Status:** Migration prepared only. Not yet executed against the live Supabase project.

## 1. Existing Curriculum Identifiers (Source of Truth)

All 6 subjects, 30 lessons, and 120 quiz questions remain in `src/learning/subjects/*.js` and are **not** duplicated in PostgreSQL:

| Subject ID (`subject_id`) | Lessons (`lesson_id`) | Question ID Prefix |
|---|---|---|
| `circuit-analysis` | `ohms-law-fundamentals`, `series-parallel-resistance`, `kvl-and-kcl`, `voltage-current-dividers`, `rc-rl-transients` | `ca1-q1` .. `ca5-q4` (20) |
| `analog-electronics` | `pn-junction-diodes-leds`, `rectification-filtering-regulation`, `bjt-operating-regions`, `mosfet-switching-fundamentals`, `op-amp-negative-feedback` | `ae1-q1` .. `ae5-q4` (20) |
| `digital-electronics` | `number-systems-binary-arithmetic`, `boolean-algebra-logic-gates`, `combinational-logic-circuits`, `flip-flops-sequential-logic`, `counters-registers-fsm` | `de1-q1` .. `de5-q4` (20) |
| `embedded-systems` | `intro-embedded-microcontrollers`, `arduino-esp32-architecture`, `gpio-digital-analog-interfacing`, `sensors-actuators-protocols`, `embedded-design-realtime` | `es1-q1` .. `es5-q4` (20) |
| `vlsi-fundamentals` | `intro-vlsi-ic-design`, `mosfet-physics-cmos`, `cmos-logic-design`, `vlsi-fabrication-process`, `physical-design-ppa` | `vl1-q1` .. `vl5-q4` (20) |
| `practical-electronics` | `measurement-instruments`, `power-supplies-regulators`, `practical-transistor-amplifiers`, `pcb-design-soldering`, `circuit-testing-fault-diagnosis` | `pe1-q1` .. `pe5-q4` (20) |

### Recommended `quiz_id` Convention for Phase 7.3.2

Lessons currently do not have a separate `quizId` field; each lesson holds a `quiz` array of 4 questions. Use a deterministic composite key:

```text
quiz_id = "${subjectId}:${lessonId}"
```

Example: `circuit-analysis:ohms-law-fundamentals`. This keeps future subject-level quizzes unambiguous (e.g., `subject:circuit-analysis`).

## 2. Recommended Phase 7.3.2 Data-Access Module

Create `src/services/progressService.js` using `getSupabaseClient()` and `getAuthState()` (returning safe no-op / empty results for guests):

- `getProfile()` / `updateDisplayName(displayName)` — read/update `public.profiles` where `id = auth.uid()`.
- `listLessonProgress()` — `select lesson_id, subject_id, completed, completed_at from lesson_progress`.
- `markLessonComplete({ subjectId, lessonId, completed = true })` — `upsert` on `(user_id, lesson_id)`.
- `unmarkLessonComplete(lessonId)` — `delete` own row from `lesson_progress`.
- `listQuizAttempts({ quizId, limit = 20 })` — `select` ordered by `created_at desc`.
- `recordQuizAttempt({ quizId, subjectId, score, totalQuestions })` — compute `percentage = Number(((score / totalQuestions) * 100).toFixed(2))` and `insert` into `quiz_attempts`.

Always let Supabase RLS enforce row ownership via the authenticated JWT; never trust a client-supplied `user_id` for authorization.

## 3. Guest vs. Signed-In Behaviour

- **Guest users:** Zero database reads or writes; Learning Centre, 45 components, 3D models, Circuit Lab, and 7 CircuitJS1 simulations remain completely stateless and accessible.
- **Signed-in users:** Load their own `lesson_progress` and `quiz_attempts` on demand when visiting `#/learn` or a lesson page. Clear in-memory progress state immediately on `SIGNED_OUT`.
- **Quiz scoring note:** Scores are client-computed self-study records intended for personal progress reflection — never treat `quiz_attempts` as authoritative or proctored examination grades.

## 4. Privilege Hardening & Pre-Existing Account Backfill

The migration explicitly enforces least privilege and backward compatibility:

- **Table privileges:** `REVOKE ALL` is executed from both `PUBLIC` and `anon` on `public.profiles`, `public.lesson_progress`, and `public.quiz_attempts`. Only the intended grants are issued to `authenticated` (`SELECT, UPDATE` on `profiles`; `SELECT, INSERT, UPDATE, DELETE` on `lesson_progress`; `SELECT, INSERT` on `quiz_attempts`).
- **Function execution privileges:** `EXECUTE` is revoked from `PUBLIC`, `anon`, and `authenticated` on both `public.set_updated_at()` and `public.handle_new_user()`. Both run via PostgreSQL triggers only (with `SET search_path = ''` and fully schema-qualified references), so they cannot be invoked directly as RPC endpoints by API roles.
- **Automatic idempotent backfill:** Section 7 of the migration inserts missing `public.profiles` rows for any users already present in `auth.users` (including Phase 7.2 test accounts), using the exact same `jsonb_typeof(raw_user_meta_data) = 'object'` and `display_name` → `full_name` → `name` extraction logic (trimmed, capped at 80 chars) and `ON CONFLICT (id) DO NOTHING` so existing profiles are never overwritten. No separate manual backfill query is required.
