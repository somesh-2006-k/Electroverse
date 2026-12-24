import assert from 'node:assert/strict';
import {
  buildQuizId,
  clearProgressState,
  getCompletedCountForSubject,
  getLatestQuizAttempt,
  getProgressState,
  isLessonCompleted,
  recordQuizAttempt,
  setLessonCompleted,
  syncProgressForUser,
  validateQuizAttemptInput,
} from '../src/services/progressService.js';

// 1. Canonical quiz_id helper
assert.equal(
  buildQuizId('circuit-analysis', 'ohms-law-fundamentals'),
  'circuit-analysis:ohms-law-fundamentals',
);

// 2. Quiz attempt validation & percentage rounding
const valid = validateQuizAttemptInput({
  quizId: 'circuit-analysis:ohms-law-fundamentals',
  subjectId: 'circuit-analysis',
  score: 3,
  totalQuestions: 4,
});
assert.equal(valid.valid, true);
assert.equal(valid.record.percentage, 75);
assert.equal(valid.record.score, 3);
assert.equal(valid.record.total_questions, 4);

const rounded = validateQuizAttemptInput({
  quizId: 'analog-electronics:bjt-operating-regions',
  subjectId: 'analog-electronics',
  score: 2,
  totalQuestions: 3,
});
assert.equal(rounded.valid, true);
assert.equal(rounded.record.percentage, 66.67);

for (const bad of [
  { quizId: '', subjectId: 'circuit-analysis', score: 1, totalQuestions: 4 },
  { quizId: 'a:b', subjectId: '', score: 1, totalQuestions: 4 },
  { quizId: 'a:b', subjectId: 'a', score: -1, totalQuestions: 4 },
  { quizId: 'a:b', subjectId: 'a', score: 5, totalQuestions: 4 },
  { quizId: 'a:b', subjectId: 'a', score: 1, totalQuestions: 0 },
  { quizId: 'a:b', subjectId: 'a', score: 1.5, totalQuestions: 4 },
]) {
  assert.equal(validateQuizAttemptInput(bad).valid, false, `Expected invalid input: ${JSON.stringify(bad)}`);
}

// 3. Guest / signed-out no-op behaviour
await syncProgressForUser(null);
const guestState = getProgressState();
assert.equal(guestState.userId, null);
assert.equal(guestState.completedCount, 0);
assert.equal(isLessonCompleted('ohms-law-fundamentals'), false);
assert.equal(getCompletedCountForSubject({ lessons: [{ id: 'ohms-law-fundamentals' }] }), 0);
assert.equal(getLatestQuizAttempt('circuit-analysis:ohms-law-fundamentals'), null);

const deniedLesson = await setLessonCompleted({
  subjectId: 'circuit-analysis',
  lessonId: 'ohms-law-fundamentals',
  completed: true,
});
assert.equal(deniedLesson.ok, false);

const deniedQuiz = await recordQuizAttempt({
  quizId: 'circuit-analysis:ohms-law-fundamentals',
  subjectId: 'circuit-analysis',
  score: 3,
  totalQuestions: 4,
});
assert.equal(deniedQuiz.ok, false);

// 4. clearProgressState resets cleanly
clearProgressState();
assert.equal(getProgressState().loaded, false);
assert.equal(getProgressState().completedCount, 0);

console.log('Progress service validation passed: quiz_id helper, score/percentage checks, guest no-ops, and state cleanup OK.');
