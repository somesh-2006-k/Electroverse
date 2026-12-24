import { getAuthState } from './authService.js';
import { getSupabaseClient } from './supabaseClient.js';

const state = {
  userId: null,
  loading: false,
  loaded: false,
  error: null,
  completedLessons: new Set(),
  quizAttempts: new Map(), // quizId -> array of latest attempts
};

const listeners = new Set();
let loadGeneration = 0;

function cloneSnapshot() {
  const attemptsObj = {};
  for (const [quizId, list] of state.quizAttempts.entries()) {
    attemptsObj[quizId] = list.slice();
  }
  return {
    userId: state.userId,
    loading: state.loading,
    loaded: state.loaded,
    error: state.error,
    completedLessons: new Set(state.completedLessons),
    completedCount: state.completedLessons.size,
    quizAttempts: attemptsObj,
  };
}

function notify() {
  const snapshot = cloneSnapshot();
  for (const listener of listeners) {
    try {
      listener(snapshot);
    } catch (error) {
      console.error('Progress listener failed.', error);
    }
  }
}

export function getProgressState() {
  return cloneSnapshot();
}

export function subscribeProgress(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isLessonCompleted(lessonId) {
  if (!state.userId || !lessonId) return false;
  return state.completedLessons.has(lessonId);
}

export function getCompletedCountForSubject(subject) {
  if (!state.userId || !subject || !Array.isArray(subject.lessons)) return 0;
  let count = 0;
  for (const lesson of subject.lessons) {
    if (state.completedLessons.has(lesson.id)) count += 1;
  }
  return count;
}

export function getLatestQuizAttempt(quizId) {
  if (!state.userId || !quizId) return null;
  const list = state.quizAttempts.get(quizId);
  return Array.isArray(list) && list.length > 0 ? list[0] : null;
}

export function getRecentQuizAttempts(limit = 10) {
  if (!state.userId) return [];
  const cap = Number.isInteger(limit) && limit > 0 ? limit : 10;
  const all = [];
  for (const list of state.quizAttempts.values()) {
    if (Array.isArray(list)) all.push(...list);
  }
  all.sort((a, b) => {
    const tA = Date.parse(a?.created_at || '') || 0;
    const tB = Date.parse(b?.created_at || '') || 0;
    return tB - tA;
  });
  return all.slice(0, cap);
}

export async function retryProgressSync() {
  const { user } = getAuthState();
  if (!user?.id) {
    clearProgressState();
    return getProgressState();
  }
  // Reset loaded/loading flags only for the active user so syncProgressForUser fetches fresh rows.
  state.loaded = false;
  state.loading = false;
  state.error = null;
  return syncProgressForUser(user);
}

export function buildQuizId(subjectId, lessonId) {
  return `${String(subjectId || '').trim()}:${String(lessonId || '').trim()}`;
}

export function validateQuizAttemptInput({ quizId, subjectId = null, score, totalQuestions }) {
  const cleanQuizId = String(quizId || '').trim();
  if (!cleanQuizId) return { valid: false, error: 'Quiz identifier is missing.' };
  const cleanSubjectId = subjectId == null ? null : String(subjectId).trim();
  if (cleanSubjectId === '') return { valid: false, error: 'Subject identifier cannot be blank.' };
  if (!Number.isInteger(totalQuestions) || totalQuestions <= 0) {
    return { valid: false, error: 'Total questions must be a positive whole number.' };
  }
  if (!Number.isInteger(score) || score < 0 || score > totalQuestions) {
    return { valid: false, error: 'Quiz score must be between 0 and total questions.' };
  }
  const percentage = Number(((score / totalQuestions) * 100).toFixed(2));
  return {
    valid: true,
    record: {
      quiz_id: cleanQuizId,
      subject_id: cleanSubjectId,
      score,
      total_questions: totalQuestions,
      percentage,
    },
  };
}

function formatProgressError(error, fallback = 'Could not sync learning progress right now.') {
  const raw = String(error?.message || error || '').trim();
  if (!raw) return fallback;
  if (/failed to fetch|networkerror|load failed/i.test(raw)) {
    return 'Could not reach Supabase. Check your connection and try again.';
  }
  if (/row-level security|permission denied/i.test(raw)) {
    return 'Your session does not have permission to update this record. Please sign in again.';
  }
  return raw;
}

export function clearProgressState() {
  loadGeneration += 1;
  state.userId = null;
  state.loading = false;
  state.loaded = false;
  state.error = null;
  state.completedLessons = new Set();
  state.quizAttempts = new Map();
  notify();
}

export async function syncProgressForUser(user) {
  const nextUserId = user?.id || null;
  if (!nextUserId) {
    if (state.userId !== null || state.loaded || state.completedLessons.size > 0 || state.quizAttempts.size > 0 || state.error) {
      clearProgressState();
    }
    return getProgressState();
  }

  // Clear previous user's data immediately if switching accounts.
  if (state.userId && state.userId !== nextUserId) {
    state.completedLessons = new Set();
    state.quizAttempts = new Map();
    state.loaded = false;
    state.error = null;
  }

  // Already loaded or loading for this user.
  if (state.userId === nextUserId && (state.loading || state.loaded)) {
    return getProgressState();
  }

  state.userId = nextUserId;
  state.loading = true;
  state.error = null;
  const gen = ++loadGeneration;
  notify();

  try {
    const client = await getSupabaseClient();
    if (!client || gen !== loadGeneration || state.userId !== nextUserId) {
      if (gen === loadGeneration) {
        state.loading = false;
        notify();
      }
      return getProgressState();
    }

    const [lessonRes, quizRes] = await Promise.all([
      client
        .from('lesson_progress')
        .select('lesson_id, subject_id, completed, completed_at')
        .eq('completed', true),
      client
        .from('quiz_attempts')
        .select('quiz_id, subject_id, score, total_questions, percentage, created_at')
        .order('created_at', { ascending: false })
        .limit(120),
    ]);

    if (gen !== loadGeneration || state.userId !== nextUserId) {
      return getProgressState();
    }

    if (lessonRes.error) throw lessonRes.error;
    if (quizRes.error) throw quizRes.error;

    const nextCompleted = new Set();
    for (const row of lessonRes.data || []) {
      if (row.completed && row.lesson_id) nextCompleted.add(row.lesson_id);
    }

    const nextAttempts = new Map();
    for (const row of quizRes.data || []) {
      if (!row.quiz_id) continue;
      if (!nextAttempts.has(row.quiz_id)) nextAttempts.set(row.quiz_id, []);
      nextAttempts.get(row.quiz_id).push(row);
    }

    state.completedLessons = nextCompleted;
    state.quizAttempts = nextAttempts;
    state.loaded = true;
    state.loading = false;
    state.error = null;
    notify();
  } catch (error) {
    if (gen !== loadGeneration) return getProgressState();
    state.loading = false;
    state.error = formatProgressError(error, 'Could not load saved learning progress.');
    notify();
  }

  return getProgressState();
}

export async function setLessonCompleted({ subjectId, lessonId, completed = true }) {
  const { user } = getAuthState();
  if (!user?.id) {
    return { ok: false, error: 'Sign in to save lesson progress.' };
  }
  const cleanSubjectId = String(subjectId || '').trim();
  const cleanLessonId = String(lessonId || '').trim();
  if (!cleanSubjectId || !cleanLessonId) {
    return { ok: false, error: 'Lesson identifier is missing.' };
  }

  const targetUserId = user.id;
  if (state.userId !== targetUserId) {
    clearProgressState();
    state.userId = targetUserId;
  }

  const prevCompleted = state.completedLessons.has(cleanLessonId);
  try {
    const client = await getSupabaseClient();
    if (!client) return { ok: false, error: 'Supabase is not configured.' };

    if (completed) {
      const { error } = await client
        .from('lesson_progress')
        .upsert(
          {
            user_id: targetUserId,
            subject_id: cleanSubjectId,
            lesson_id: cleanLessonId,
            completed: true,
            completed_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,lesson_id' },
        );
      if (error) throw error;
      if (state.userId === targetUserId) {
        state.completedLessons.add(cleanLessonId);
        state.error = null;
        notify();
      }
    } else {
      const { error } = await client
        .from('lesson_progress')
        .delete()
        .eq('lesson_id', cleanLessonId);
      if (error) throw error;
      if (state.userId === targetUserId) {
        state.completedLessons.delete(cleanLessonId);
        state.error = null;
        notify();
      }
    }

    return { ok: true, completed: Boolean(completed) };
  } catch (error) {
    if (state.userId === targetUserId) {
      if (prevCompleted) state.completedLessons.add(cleanLessonId);
      else state.completedLessons.delete(cleanLessonId);
      state.error = formatProgressError(error, 'Could not update lesson completion.');
      notify();
    }
    return { ok: false, error: formatProgressError(error, 'Could not update lesson completion.') };
  }
}

export async function recordQuizAttempt({ quizId, subjectId = null, score, totalQuestions }) {
  const { user } = getAuthState();
  if (!user?.id) {
    return { ok: false, error: 'Sign in to save quiz attempts.' };
  }

  const validation = validateQuizAttemptInput({ quizId, subjectId, score, totalQuestions });
  if (!validation.valid) {
    return { ok: false, error: validation.error };
  }

  const targetUserId = user.id;
  if (state.userId !== targetUserId) {
    clearProgressState();
    state.userId = targetUserId;
  }

  try {
    const client = await getSupabaseClient();
    if (!client) return { ok: false, error: 'Supabase is not configured.' };

    const { data, error } = await client
      .from('quiz_attempts')
      .insert({
        user_id: targetUserId,
        ...validation.record,
      })
      .select('quiz_id, subject_id, score, total_questions, percentage, created_at')
      .single();

    if (error) throw error;

    if (state.userId === targetUserId && data) {
      const existing = state.quizAttempts.get(data.quiz_id) || [];
      state.quizAttempts.set(data.quiz_id, [data, ...existing].slice(0, 20));
      state.error = null;
      notify();
    }

    return { ok: true, attempt: data };
  } catch (error) {
    const message = formatProgressError(error, 'Could not save quiz attempt.');
    return { ok: false, error: message };
  }
}
