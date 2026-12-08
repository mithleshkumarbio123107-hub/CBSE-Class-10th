import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MinusCircle,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { DIFFICULTIES, getChapterMeta } from '../data/questionBank';
import type { ActiveSession, Difficulty, Question } from '../types/quiz';

interface ResultsViewProps {
  session: ActiveSession;
  questions: Question[];
  timeSpentSeconds: number;
  onRetakeMissed: (missedQuestionIds: number[]) => void;
  onStartNewQuiz: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const ResultsView: React.FC<ResultsViewProps> = ({
  session,
  questions,
  timeSpentSeconds,
  onRetakeMissed,
  onStartNewQuiz,
}) => {
  const chapterMeta = useMemo(
    () => getChapterMeta(session.config.chapterId),
    [session.config.chapterId]
  );

  const [reviewFilter, setReviewFilter] = useState<
    'all' | 'incorrect' | 'correct' | 'skipped' | 'pyq'
  >('all');

  const analytics = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let skipped = 0;
    let pyqTotal = 0;
    let pyqCorrect = 0;
    const missedIds: number[] = [];

    const byTopic: Record<string, { total: number; correct: number }> = {};
    for (const sub of chapterMeta.subtopics) {
      byTopic[sub] = { total: 0, correct: 0 };
    }

    const byDifficulty: Record<Difficulty, { total: number; correct: number }> = {
      Easy: { total: 0, correct: 0 },
      Moderate: { total: 0, correct: 0 },
      Difficult: { total: 0, correct: 0 },
    };

    for (const q of questions) {
      if (!byTopic[q.topic]) {
        byTopic[q.topic] = { total: 0, correct: 0 };
      }
      byTopic[q.topic].total += 1;
      byDifficulty[q.difficulty].total += 1;
      if (q.pyqYear) pyqTotal += 1;

      const chosen = session.answers[q.id];
      if (chosen === undefined) {
        skipped += 1;
        missedIds.push(q.id);
      } else if (chosen === q.answer) {
        correct += 1;
        byTopic[q.topic].correct += 1;
        byDifficulty[q.difficulty].correct += 1;
        if (q.pyqYear) pyqCorrect += 1;
      } else {
        incorrect += 1;
        missedIds.push(q.id);
      }
    }

    const accuracy =
      questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

    return {
      correct,
      incorrect,
      skipped,
      pyqTotal,
      pyqCorrect,
      accuracy,
      missedIds,
      byTopic,
      byDifficulty,
    };
  }, [questions, session.answers, chapterMeta.subtopics]);

  const filteredQuestions = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx, chosen: session.answers[q.id] }))
      .filter(({ q, chosen }) => {
        if (reviewFilter === 'correct') return chosen === q.answer;
        if (reviewFilter === 'incorrect')
          return chosen !== undefined && chosen !== q.answer;
        if (reviewFilter === 'skipped') return chosen === undefined;
        if (reviewFilter === 'pyq') return Boolean(q.pyqYear);
        return true;
      });
  }, [questions, session.answers, reviewFilter]);

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}m ${String(rem).padStart(2, '0')}s`;
  };

  const performanceSummary =
    analytics.accuracy >= 85
      ? 'Excellent CBSE board readiness across this chapter.'
      : analytics.accuracy >= 65
      ? 'Good conceptual foundation; review the missed questions and PYQs below.'
      : 'Study the NCERT explanations below and retake your missed questions.';

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header Scorecard */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs text-slate-500 mb-1.5">
              Class 10 Biology · {chapterMeta.number}. {chapterMeta.title} ·{' '}
              {chapterMeta.ncertChapter} · Mock Test Scorecard
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {session.config.studentName}
              {session.config.studentRoll ? ` (${session.config.studentRoll})` : ''}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">{performanceSummary}</p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Scorecard
            </button>
            {analytics.missedIds.length > 0 && (
              <button
                type="button"
                onClick={() => onRetakeMissed(analytics.missedIds)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Missed ({analytics.missedIds.length})
              </button>
            )}
            <button
              type="button"
              onClick={onStartNewQuiz}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              All Chapters
            </button>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-5 pt-6 tabular-nums">
          <div>
            <div className="text-xs text-slate-500">Total Score</div>
            <div className="text-2xl font-bold text-slate-900 font-[var(--font-mono)] mt-1">
              {analytics.correct}/{questions.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Accuracy</div>
            <div className="text-2xl font-bold text-emerald-700 font-[var(--font-mono)] mt-1">
              {analytics.accuracy}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Correct</div>
            <div className="text-2xl font-bold text-emerald-700 font-[var(--font-mono)] mt-1">
              {analytics.correct}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Incorrect</div>
            <div className="text-2xl font-bold text-rose-700 font-[var(--font-mono)] mt-1">
              {analytics.incorrect}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">CBSE PYQs</div>
            <div className="text-2xl font-bold text-sky-700 font-[var(--font-mono)] mt-1">
              {analytics.pyqCorrect}/{analytics.pyqTotal}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Time Taken</div>
            <div className="text-2xl font-bold text-slate-900 font-[var(--font-mono)] mt-1">
              {formatDuration(timeSpentSeconds)}
            </div>
          </div>
        </div>
      </section>

      {/* Topic & Difficulty Breakdown */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Accuracy by Subtopic ({chapterMeta.shortTitle})
          </h2>
          <div className="space-y-4">
            {Object.entries(analytics.byTopic).map(([topic, stat]) => {
              if (stat.total === 0) return null;
              const pct = Math.round((stat.correct / stat.total) * 100);
              return (
                <div key={topic} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm tabular-nums">
                    <span className="font-medium text-slate-800">{topic}</span>
                    <span className="text-slate-600 font-[var(--font-mono)]">
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-700 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Accuracy by Difficulty Level
          </h2>
          <div className="space-y-4">
            {DIFFICULTIES.map((diff) => {
              const stat = analytics.byDifficulty[diff];
              if (stat.total === 0) return null;
              const pct = Math.round((stat.correct / stat.total) * 100);
              const barColor =
                diff === 'Easy'
                  ? 'bg-emerald-600'
                  : diff === 'Moderate'
                  ? 'bg-amber-600'
                  : 'bg-rose-600';
              return (
                <div key={diff} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm tabular-nums">
                    <span className="font-medium text-slate-800">{diff}</span>
                    <span className="text-slate-600 font-[var(--font-mono)]">
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Question-by-Question Review */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            Answer Key &amp; NCERT Explanations
          </h2>

          <div className="no-print flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-fit text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                reviewFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('incorrect')}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                reviewFilter === 'incorrect'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Incorrect ({analytics.incorrect})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('correct')}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                reviewFilter === 'correct'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Correct ({analytics.correct})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('skipped')}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                reviewFilter === 'skipped'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Skipped ({analytics.skipped})
            </button>
            {analytics.pyqTotal > 0 && (
              <button
                type="button"
                onClick={() => setReviewFilter('pyq')}
                className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                  reviewFilter === 'pyq'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                CBSE PYQs ({analytics.pyqTotal})
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              No questions match this filter.
            </div>
          ) : (
            filteredQuestions.map(({ q, idx, chosen }) => {
              const isCorrect = chosen === q.answer;
              const isSkipped = chosen === undefined;

              return (
                <article
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex flex-wrap items-center gap-2 tabular-nums">
                      <span className="font-semibold text-slate-900 font-[var(--font-mono)]">
                        Q{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.ncertRef}</span>
                      {q.pyqYear && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-sky-700">
                            {q.pyqYear}
                          </span>
                        </>
                      )}
                    </div>

                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Correct
                      </span>
                    ) : isSkipped ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                        <MinusCircle className="w-4 h-4" />
                        Skipped
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                        <XCircle className="w-4 h-4" />
                        Incorrect
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 leading-snug">
                    {q.question}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm pt-1">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-xs text-slate-500 block mb-0.5">
                        Your Answer
                      </span>
                      <span
                        className={
                          isSkipped
                            ? 'text-slate-500 italic'
                            : isCorrect
                            ? 'font-medium text-emerald-800'
                            : 'font-medium text-rose-800'
                        }
                      >
                        {isSkipped
                          ? 'Not answered'
                          : `${OPTION_LETTERS[chosen]}. ${q.options[chosen]}`}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200">
                      <span className="text-xs text-emerald-700 block mb-0.5">
                        Correct Answer
                      </span>
                      <span className="font-medium text-emerald-900">
                        {OPTION_LETTERS[q.answer]}. {q.options[q.answer]}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed pt-1">
                    <strong className="text-slate-800 font-semibold">
                      Explanation:{' '}
                    </strong>
                    {q.explanation}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
};
