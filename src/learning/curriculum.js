import { CIRCUIT_ANALYSIS } from './subjects/circuit-analysis.js';
import { ANALOG_ELECTRONICS } from './subjects/analog-electronics.js';
import { DIGITAL_ELECTRONICS } from './subjects/digital-electronics.js';
import { EMBEDDED_SYSTEMS } from './subjects/embedded-systems.js';
import { VLSI_FUNDAMENTALS } from './subjects/vlsi-fundamentals.js';
import { PRACTICAL_ELECTRONICS } from './subjects/practical-electronics.js';

export const LEARNING_SUBJECTS = Object.freeze([
  CIRCUIT_ANALYSIS,
  ANALOG_ELECTRONICS,
  DIGITAL_ELECTRONICS,
  EMBEDDED_SYSTEMS,
  VLSI_FUNDAMENTALS,
  PRACTICAL_ELECTRONICS,
]);

export const LEARNING_LEVELS = Object.freeze(['Beginner', 'Intermediate', 'Advanced']);

export function findSubject(subjectId) {
  return LEARNING_SUBJECTS.find((subject) => subject.id === subjectId) || null;
}

export function findLesson(subjectId, lessonId) {
  const subject = findSubject(subjectId);
  if (!subject) return null;
  const lesson = subject.lessons.find((entry) => entry.id === lessonId) || null;
  return lesson ? { subject, lesson } : null;
}

export function getSubjectStats(subject) {
  const lessonCount = subject.lessons.length;
  const quizCount = subject.lessons.reduce((sum, lesson) => sum + (lesson.quiz?.length || 0), 0);
  const problemCount = subject.lessons.reduce((sum, lesson) => sum + (lesson.solvedProblems?.length || 0), 0);
  return { lessonCount, quizCount, problemCount };
}

export function getCurriculumSummary() {
  return LEARNING_SUBJECTS.reduce(
    (acc, subject) => {
      const stats = getSubjectStats(subject);
      acc.subjectCount += 1;
      acc.lessonCount += stats.lessonCount;
      acc.quizCount += stats.quizCount;
      acc.problemCount += stats.problemCount;
      acc.plannedTopicCount += subject.plannedTopics.length;
      if (stats.lessonCount > 0) acc.publishedSubjectCount += 1;
      return acc;
    },
    { subjectCount: 0, publishedSubjectCount: 0, lessonCount: 0, quizCount: 0, problemCount: 0, plannedTopicCount: 0 },
  );
}

export function getAdjacentLessons(subject, lessonId) {
  const index = subject.lessons.findIndex((entry) => entry.id === lessonId);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? subject.lessons[index - 1] : null,
    next: index < subject.lessons.length - 1 ? subject.lessons[index + 1] : null,
  };
}
