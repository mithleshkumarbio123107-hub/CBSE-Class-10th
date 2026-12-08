import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  XCircle,
} from 'lucide-react';
import { getChapterMeta } from '../data/questionBank';
import type { ActiveSession, Question } from '../types/quiz';

interface QuizStageProps {
  session: ActiveSession;
  questions: Question[];
  onUpdateSession: (next: ActiveSession) => void;
  onSubmitQuiz: (finalSession: ActiveSession) => void;
  onExitToHome: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizStage: React.FC<QuizStageProps> = ({
  session,
  questions,
  onUpdateSession,
  onSubmitQuiz,
  onExitToHome,
}) => {
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [paletteFilter, setPaletteFilter] = useState<'all' | 'unanswered' | 'marked'>('all');

  const chapterMeta = useMemo(
    () => getChapterMeta(session.config.chapterId),
    [session.config.chapterId]
  );

  const currentQuestion = questions[session.currentIndex];
  const chosenOption = session.answers[currentQuestion.id];
  const isMarked = session.markedForReview.includes(currentQuestion.id);
  const isPracticeRevealed =
    session.config.mode === 'practice' &&
    session.revealedIds.includes(currentQuestion.id);

  const answeredCount = Object.keys(session.answers).length;
  const remainingCount = questions.length - answeredCount;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  // Timer tick (countdown in exam mode, stopwatch elapsed tracked via remainingSeconds/startedAt)
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (session.config.mode === 'exam') {
        if (session.remainingSeconds <= 1) {
          window.clearInterval(interval);
          onSubmitQuiz({ ...session, remainingSeconds: 0 });
        } else {
          onUpdateSession({
            ...session,
            remainingSeconds: session.remainingSeconds - 1,
          });
        }
      } else {
        onUpdateSession({
          ...session,
          remainingSeconds: session.remainingSeconds + 1,
        });
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [session, onUpdateSession, onSubmitQuiz]);

  // Keyboard shortcuts (1-4 / A-D to choose, Left/Right arrows to navigate)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showSubmitConfirm) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'arrowright' && session.currentIndex < questions.length - 1) {
        onUpdateSession({ ...session, currentIndex: session.currentIndex + 1 });
      } else if (key === 'arrowleft' && session.currentIndex > 0) {
        onUpdateSession({ ...session, currentIndex: session.currentIndex - 1 });
      } else if (['1', '2', '3', '4', 'a', 'b', 'c', 'd'].includes(key)) {
        const map: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        handleSelectOption(map[key]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleSelectOption = (optionIndex: number) => {
    if (isPracticeRevealed) return;
    const nextAnswers = { ...session.answers, [currentQuestion.id]: optionIndex };
    const nextRevealed =
      session.config.mode === 'practice'
        ? Array.from(new Set([...session.revealedIds, currentQuestion.id]))
        : session.revealedIds;

    onUpdateSession({
      ...session,
      answers: nextAnswers,
      revealedIds: nextRevealed,
    });
  };

  const handleClearChoice = () => {
    if (isPracticeRevealed) return;
    const nextAnswers = { ...session.answers };
    delete nextAnswers[currentQuestion.id];
    onUpdateSession({ ...session, answers: nextAnswers });
  };

  const handleToggleMark = () => {
    const exists = session.markedForReview.includes(currentQuestion.id);
    const nextMarked = exists
      ? session.markedForReview.filter((id) => id !== currentQuestion.id)
      : [...session.markedForReview, currentQuestion.id];
    onUpdateSession({ ...session, markedForReview: nextMarked });
  };

  const goToIndex = (index: number) => {
    if (index < 0 || index >= questions.length) return;
    onUpdateSession({ ...session, currentIndex: index });
  };

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(
        2,
        '0'
      )}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const filteredPaletteIndices = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (paletteFilter === 'unanswered') return session.answers[q.id] === undefined;
        if (paletteFilter === 'marked') return session.markedForReview.includes(q.id);
        return true;
      });
  }, [questions, paletteFilter, session.answers, session.markedForReview]);

  const isLowTime = session.config.mode === 'exam' && session.remainingSeconds <= 180;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Compact Quiz Top Strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            <span className="font-semibold text-slate-800">
              {chapterMeta.number}. {chapterMeta.title}
            </span>
            {' · '}
            {session.config.studentName}
            {session.config.studentRoll ? ` (${session.config.studentRoll})` : ''} ·{' '}
            {session.config.mode === 'exam' ? 'Timed Exam Mode' : 'Practice Mode'}
          </p>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-sm font-semibold text-slate-900 tabular-nums">
              {answeredCount} of {questions.length} Answered ({progressPct}%)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-[var(--font-mono)] font-semibold tabular-nums ${
              isLowTime
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(session.remainingSeconds)}</span>
            <span className="text-xs font-sans font-normal text-slate-500">
              {session.config.mode === 'exam' ? 'left' : 'elapsed'}
            </span>
          </div>

          <button
            type="button"
            onClick={onExitToHome}
            className="px-3.5 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Save & Pause
          </button>
        </div>
      </div>

      {/* Progress Hairline Bar */}
      <div
        className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-6"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-emerald-700 transition-transform duration-200 origin-left"
          style={{ transform: `scaleX(${answeredCount / questions.length})` }}
        />
      </div>

      {/* Two-Zone Educational Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Zone: Active Question Canvas */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {/* Unboxed Metadata Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              <span className="font-semibold text-slate-900 font-[var(--font-mono)]">
                Question {session.currentIndex + 1} / {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">
                {currentQuestion.topic}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  currentQuestion.difficulty === 'Easy'
                    ? 'font-medium text-emerald-700'
                    : currentQuestion.difficulty === 'Moderate'
                    ? 'font-medium text-amber-700'
                    : 'font-medium text-rose-700'
                }
              >
                {currentQuestion.difficulty}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.ncertRef}</span>
              {currentQuestion.pyqYear && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-sky-700">
                    {currentQuestion.pyqYear}
                  </span>
                </>
              )}
            </div>

            {isMarked && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                <Bookmark className="w-3.5 h-3.5 fill-amber-600 text-amber-600" />
                Marked for Review
              </span>
            )}
          </div>

          {/* Question Stem */}
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed mt-5 mb-6">
            {currentQuestion.question}
          </h1>

          {/* 4 Options */}
          <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
            {currentQuestion.options.map((optText, optIndex) => {
              const isSelected = chosenOption === optIndex;
              const isCorrectOption = optIndex === currentQuestion.answer;

              let containerStyle =
                'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 text-slate-800';
              let letterStyle = 'bg-slate-100 text-slate-700 border-slate-200';
              let statusLabel: React.ReactNode = null;

              if (isPracticeRevealed) {
                if (isCorrectOption) {
                  containerStyle =
                    'border-emerald-600 bg-emerald-50/70 text-slate-900';
                  letterStyle = 'bg-emerald-700 text-white border-emerald-700';
                  statusLabel = (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0 ml-auto">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct
                    </span>
                  );
                } else if (isSelected && !isCorrectOption) {
                  containerStyle = 'border-rose-600 bg-rose-50/70 text-slate-900';
                  letterStyle = 'bg-rose-600 text-white border-rose-600';
                  statusLabel = (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0 ml-auto">
                      <XCircle className="w-4 h-4" />
                      Your Choice
                    </span>
                  );
                } else {
                  containerStyle = 'border-slate-200 bg-white text-slate-500';
                }
              } else if (isSelected) {
                containerStyle =
                  'border-sky-600 bg-sky-50/70 text-slate-900';
                letterStyle = 'bg-sky-700 text-white border-sky-700';
                statusLabel = (
                  <span className="text-xs font-semibold text-sky-800 shrink-0 ml-auto">
                    Selected
                  </span>
                );
              }

              return (
                <button
                  key={optIndex}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isPracticeRevealed}
                  onClick={() => handleSelectOption(optIndex)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${containerStyle}`}
                >
                  <span
                    className={`w-7 h-7 rounded-md border text-xs font-[var(--font-mono)] font-semibold flex items-center justify-center shrink-0 mt-0.5 ${letterStyle}`}
                  >
                    {OPTION_LETTERS[optIndex]}
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed flex-1">
                    {optText}
                  </span>
                  {statusLabel}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation Box (Practice Mode) */}
          {isPracticeRevealed && (
            <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-sm font-semibold mb-1.5">
                {chosenOption === currentQuestion.answer ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span className="text-emerald-800">
                      Correct Answer ({OPTION_LETTERS[currentQuestion.answer]})
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-700" />
                    <span className="text-rose-800">
                      Incorrect — Correct Answer is{' '}
                      {OPTION_LETTERS[currentQuestion.answer]}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {currentQuestion.explanation}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Reference: {currentQuestion.ncertRef}
              </p>
            </div>
          )}

          {/* Action Footer */}
          <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMark}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isMarked
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                {isMarked ? 'Unmark Review' : 'Mark for Review'}
              </button>

              {!isPracticeRevealed && chosenOption !== undefined && (
                <button
                  type="button"
                  onClick={handleClearChoice}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eraser className="w-4 h-4" />
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={session.currentIndex === 0}
                onClick={() => goToIndex(session.currentIndex - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {session.currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToIndex(session.currentIndex + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  Submit Quiz
                </button>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4 hidden sm:block">
            Keyboard shortcuts: press A–D or 1–4 to answer, Left / Right arrows
            to navigate.
          </p>
        </section>

        {/* Right Zone: Question Navigator & Submit Panel */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 lg:sticky lg:top-20 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Question Navigator
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {remainingCount} unanswered
            </span>
          </div>

          {/* Filter Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setPaletteFilter('all')}
              className={`py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                paletteFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setPaletteFilter('unanswered')}
              className={`py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                paletteFilter === 'unanswered'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Left ({remainingCount})
            </button>
            <button
              type="button"
              onClick={() => setPaletteFilter('marked')}
              className={`py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
                paletteFilter === 'marked'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Review ({session.markedForReview.length})
            </button>
          </div>

          {/* Number Grid */}
          <div className="max-h-72 overflow-y-auto pr-1">
            {filteredPaletteIndices.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                No questions in this filter.
              </p>
            ) : (
              <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-1.5">
                {filteredPaletteIndices.map(({ q, idx }) => {
                  const isCurrent = idx === session.currentIndex;
                  const isAnswered = session.answers[q.id] !== undefined;
                  const isFlagged = session.markedForReview.includes(q.id);
                  const isRevealed =
                    session.config.mode === 'practice' &&
                    session.revealedIds.includes(q.id);
                  const isRight = isRevealed && session.answers[q.id] === q.answer;
                  const isWrong = isRevealed && session.answers[q.id] !== q.answer;

                  let tileClass =
                    'bg-white border-slate-200 text-slate-700 hover:border-slate-400';
                  if (isRight) {
                    tileClass = 'bg-emerald-50 border-emerald-500 text-emerald-800';
                  } else if (isWrong) {
                    tileClass = 'bg-rose-50 border-rose-400 text-rose-800';
                  } else if (isFlagged) {
                    tileClass = 'bg-amber-50 border-amber-400 text-amber-800';
                  } else if (isAnswered) {
                    tileClass = 'bg-sky-50 border-sky-500 text-sky-800';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToIndex(idx)}
                      aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}${isFlagged ? ', marked for review' : ''}`}
                      className={`h-9 rounded-md border text-xs font-[var(--font-mono)] font-medium transition-colors cursor-pointer relative ${tileClass} ${
                        isCurrent ? 'ring-2 ring-slate-900 ring-offset-1 font-bold' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Explicit Accessible Legend */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-sky-500 bg-sky-50 inline-block shrink-0" />
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-amber-400 bg-amber-50 inline-block shrink-0" />
              <span>Marked Review</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-slate-200 bg-white inline-block shrink-0" />
              <span>Unanswered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-slate-900 bg-white ring-1 ring-slate-900 inline-block shrink-0" />
              <span>Current</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitConfirm(true)}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Finish & View Score
          </button>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-dialog-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-5">
            <div>
              <h3
                id="submit-dialog-title"
                className="text-lg font-bold text-slate-900"
              >
                Submit Quiz & View Results?
              </h3>
              <p className="text-sm text-slate-600 mt-1.5">
                You have answered{' '}
                <strong className="text-slate-900 tabular-nums">
                  {answeredCount} of {questions.length}
                </strong>{' '}
                questions.
                {remainingCount > 0
                  ? ` ${remainingCount} questions are still unanswered.`
                  : ' All questions have been answered.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Continue Quiz
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubmitConfirm(false);
                  onSubmitQuiz(session);
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
              >
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
