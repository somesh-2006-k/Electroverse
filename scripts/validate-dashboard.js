import assert from 'node:assert/strict';
import { LEARNING_SUBJECTS } from '../src/learning/curriculum.js';
import {
  computeDashboardMetrics,
  renderDashboardMarkup,
  resolveQuizTitle,
} from '../src/account/DashboardPage.js';
import { getRecentQuizAttempts } from '../src/services/progressService.js';

// 1. Completion math ignores unknown lesson IDs
const withUnknown = computeDashboardMetrics(
  LEARNING_SUBJECTS,
  new Set(['ohms-law-fundamentals', 'does-not-exist-anywhere']),
);
assert.equal(withUnknown.totalLessons, 30);
assert.equal(withUnknown.completedLessons, 1);
assert.equal(withUnknown.overallPercent, 3);
assert.equal(withUnknown.isAllComplete, false);
assert.equal(withUnknown.nextLesson.lessonId, 'series-parallel-resistance');

// 2. Empty progress starts at first lesson
const empty = computeDashboardMetrics(LEARNING_SUBJECTS, new Set());
assert.equal(empty.completedLessons, 0);
assert.equal(empty.overallPercent, 0);
assert.equal(empty.nextLesson.lessonId, 'ohms-law-fundamentals');

// 3. All-complete state
const allIds = new Set(LEARNING_SUBJECTS.flatMap((s) => s.lessons.map((l) => l.id)));
const done = computeDashboardMetrics(LEARNING_SUBJECTS, allIds);
assert.equal(done.completedLessons, 30);
assert.equal(done.overallPercent, 100);
assert.equal(done.isAllComplete, true);
assert.equal(done.nextLesson, null);

// 4. Empty-curriculum state
const zeroCurr = computeDashboardMetrics([], new Set(['ohms-law-fundamentals']));
assert.equal(zeroCurr.isEmptyCurriculum, true);
assert.equal(zeroCurr.totalLessons, 0);
assert.equal(zeroCurr.completedLessons, 0);
assert.equal(zeroCurr.overallPercent, 0);
assert.equal(zeroCurr.nextLesson, null);

// 5. Quiz title resolution (known & unknown fallback)
const resolvedKnown = resolveQuizTitle({
  quiz_id: 'circuit-analysis:ohms-law-fundamentals',
  subject_id: 'circuit-analysis',
});
assert.equal(resolvedKnown.subjectTitle, 'Circuit Analysis');
assert.ok(resolvedKnown.lessonTitle.includes('Ohm'));
assert.equal(resolvedKnown.href, '#/learn/circuit-analysis/ohms-law-fundamentals');

const resolvedUnknown = resolveQuizTitle({ quiz_id: 'legacy-quiz', subject_id: null });
assert.equal(resolvedUnknown.lessonTitle, 'legacy-quiz');
assert.equal(resolvedUnknown.href, '#/learn');

// 6. Guest markup
const guestHtml = renderDashboardMarkup({
  authState: { user: null },
  progressState: { userId: null, loading: false, loaded: false, error: null, completedLessons: new Set() },
});
assert.ok(guestHtml.includes('Sign in to track your progress.'));
assert.ok(guestHtml.includes('#/login?next=/dashboard'));

// 7. Loading state must NOT display unverified 0%
const signedInAuth = { user: { id: 'user-1', email: 'student@example.edu', user_metadata: { display_name: 'Student' } } };
const loadingHtml = renderDashboardMarkup({
  authState: signedInAuth,
  progressState: { userId: 'user-1', loading: true, loaded: false, error: null, completedLessons: new Set() },
});
assert.ok(loadingHtml.includes('data-dash-loading'));
assert.ok(loadingHtml.includes('Loading…'));
assert.ok(!loadingHtml.includes('<strong>0 / 30</strong>'));
assert.ok(!loadingHtml.includes('<span>0%</span>'));

// 8. Error state must NOT display unverified 0%, must include Retry and curriculum links
const errorHtml = renderDashboardMarkup({
  authState: signedInAuth,
  progressState: { userId: 'user-1', loading: false, loaded: false, error: 'Network unavailable', completedLessons: new Set() },
});
assert.ok(errorHtml.includes('data-dash-error'));
assert.ok(errorHtml.includes('data-dash-retry'));
assert.ok(errorHtml.includes('Unavailable'));
assert.ok(!errorHtml.includes('<strong>0 / 30</strong>'));
assert.ok(errorHtml.includes('#/learn/circuit-analysis'));

// 9. Ready empty signed-in user state
const emptyUserHtml = renderDashboardMarkup({
  authState: signedInAuth,
  progressState: { userId: 'user-1', loading: false, loaded: true, error: null, completedLessons: new Set() },
  recentAttempts: [],
});
assert.ok(emptyUserHtml.includes('0 / 30'));
assert.ok(emptyUserHtml.includes('Start first lesson'));
assert.ok(emptyUserHtml.includes('No saved quiz attempts yet.'));

// 10. Ready populated state caps displayed attempts at 10 and avoids lifetime-count claim
const twelveAttempts = Array.from({ length: 12 }, (_, i) => ({
  quiz_id: 'circuit-analysis:ohms-law-fundamentals',
  subject_id: 'circuit-analysis',
  score: i % 5,
  total_questions: 4,
  percentage: Math.min(100, (i % 5) * 25),
  created_at: new Date(Date.UTC(2026, 11, 20 - i)).toISOString(),
}));
const populatedHtml = renderDashboardMarkup({
  authState: signedInAuth,
  progressState: { userId: 'user-1', loading: false, loaded: true, error: null, completedLessons: new Set(['ohms-law-fundamentals']) },
  recentAttempts: twelveAttempts,
});
assert.equal((populatedHtml.match(/<tr>/g) || []).length, 11, 'Expected 1 header row + 10 attempt rows.');
assert.ok(populatedHtml.includes('Up to 10 most recent saved attempts'));
assert.ok(populatedHtml.includes('1 / 30'));
assert.ok(!/lifetime/i.test(populatedHtml));

// 11. All-complete signed-in state
const allCompleteHtml = renderDashboardMarkup({
  authState: signedInAuth,
  progressState: { userId: 'user-1', loading: false, loaded: true, error: null, completedLessons: allIds },
  recentAttempts: [],
});
assert.ok(allCompleteHtml.includes('You completed all 30 published lessons.'));
assert.ok(allCompleteHtml.includes('100%'));

// 12. Guest getRecentQuizAttempts returns []
assert.deepEqual(getRecentQuizAttempts(10), []);

console.log('Dashboard validation passed: completion math, unknown-ID filtering, empty/all-complete states, loading/error states, 10-row cap, and guest markup OK.');
