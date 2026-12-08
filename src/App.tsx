import { useCallback, useEffect, useMemo, useState } from 'react';
import { EmbedModal } from './components/EmbedModal';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { QuizStage } from './components/QuizStage';
import { ResultsView } from './components/ResultsView';
import {
  filterChapterQuestions,
  getAllQuestions,
  getChapterMeta,
  shuffleArray,
} from './data/questionBank';
import type { ActiveSession, Question, QuizAttempt, QuizConfig } from './types/quiz';
import {
  clearActiveSession,
  clearAttempts,
  loadActiveSession,
  loadAttempts,
  saveActiveSession,
  saveAttempt,
} from './utils/storage';

type ViewState = 'landing' | 'quiz' | 'results';

export default function App() {
  const isEmbed = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('embed') === '1';
  }, []);

  const questionMap = useMemo(() => {
    const map = new Map<number, Question>();
    for (const q of getAllQuestions()) {
      map.set(q.id, q);
    }
    return map;
  }, []);

  const [view, setView] = useState<ViewState>('landing');
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [completedSession, setCompletedSession] = useState<ActiveSession | null>(
    null
  );
  const [completedDuration, setCompletedDuration] = useState<number>(0);
  const [savedSession, setSavedSession] = useState<ActiveSession | null>(() =>
    loadActiveSession()
  );
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => loadAttempts());
  const [embedModalOpen, setEmbedModalOpen] = useState(false);

  const resolveQuestions = useCallback(
    (ids: number[]): Question[] => {
      return ids
        .map((id) => questionMap.get(id))
        .filter((q): q is Question => Boolean(q));
    },
    [questionMap]
  );

  useEffect(() => {
    if (view === 'quiz' && activeSession) {
      saveActiveSession(activeSession);
      setSavedSession(activeSession);
    }
  }, [view, activeSession]);

  const startQuiz = useCallback((config: QuizConfig) => {
    const filtered = filterChapterQuestions(
      config.chapterId,
      config.topicFilter,
      config.difficultyFilter,
      config.pyqOnly
    );
    const ordered = config.shuffleQuestions ? shuffleArray(filtered) : filtered;
    const picked = ordered.slice(0, config.questionLimit);
    if (picked.length === 0) return;

    const initialSeconds = config.mode === 'exam' ? picked.length * 60 : 0;
    const session: ActiveSession = {
      config,
      questionIds: picked.map((q) => q.id),
      answers: {},
      markedForReview: [],
      currentIndex: 0,
      startedAt: Date.now(),
      remainingSeconds: initialSeconds,
      revealedIds: [],
    };

    setActiveSession(session);
    setCompletedSession(null);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResumeSession = useCallback(() => {
    if (!savedSession) return;
    setActiveSession(savedSession);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [savedSession]);

  const handleDiscardSession = useCallback(() => {
    clearActiveSession();
    setSavedSession(null);
    setActiveSession(null);
  }, []);

  const handleSubmitQuiz = useCallback(
    (finalSession: ActiveSession) => {
      const qs = resolveQuestions(finalSession.questionIds);
      let correctCount = 0;
      let incorrectCount = 0;
      let skippedCount = 0;

      for (const q of qs) {
        const chosen = finalSession.answers[q.id];
        if (chosen === undefined) skippedCount += 1;
        else if (chosen === q.answer) correctCount += 1;
        else incorrectCount += 1;
      }

      const timeSpentSeconds =
        finalSession.config.mode === 'exam'
          ? Math.max(1, qs.length * 60 - finalSession.remainingSeconds)
          : Math.max(1, finalSession.remainingSeconds);

      const accuracy =
        qs.length > 0 ? Math.round((correctCount / qs.length) * 100) : 0;

      const chapterMeta = getChapterMeta(finalSession.config.chapterId);

      const attempt: QuizAttempt = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        chapterId: finalSession.config.chapterId,
        chapterTitle: chapterMeta.title,
        studentName: finalSession.config.studentName,
        studentRoll: finalSession.config.studentRoll,
        dateIso: new Date().toISOString(),
        mode: finalSession.config.mode,
        topicFilter: finalSession.config.topicFilter,
        difficultyFilter: finalSession.config.difficultyFilter,
        pyqOnly: finalSession.config.pyqOnly,
        totalQuestions: qs.length,
        correctCount,
        incorrectCount,
        skippedCount,
        accuracy,
        timeSpentSeconds,
      };

      const updatedAttempts = saveAttempt(attempt);
      setAttempts(updatedAttempts);
      clearActiveSession();
      setSavedSession(null);
      setActiveSession(null);
      setCompletedSession(finalSession);
      setCompletedDuration(timeSpentSeconds);
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [resolveQuestions]
  );

  const handleRetakeMissed = useCallback(
    (missedIds: number[]) => {
      if (!completedSession || missedIds.length === 0) return;
      const nextConfig: QuizConfig = {
        ...completedSession.config,
        questionLimit: missedIds.length,
        mode: 'practice',
      };
      const session: ActiveSession = {
        config: nextConfig,
        questionIds: missedIds,
        answers: {},
        markedForReview: [],
        currentIndex: 0,
        startedAt: Date.now(),
        remainingSeconds: 0,
        revealedIds: [],
      };
      setActiveSession(session);
      setCompletedSession(null);
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [completedSession]
  );

  const handleNavigateHome = useCallback((sectionId?: string) => {
    setView('landing');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleClearHistory = useCallback(() => {
    clearAttempts();
    setAttempts([]);
  }, []);

  const activeQuestions = useMemo(
    () => (activeSession ? resolveQuestions(activeSession.questionIds) : []),
    [activeSession, resolveQuestions]
  );

  const completedQuestions = useMemo(
    () => (completedSession ? resolveQuestions(completedSession.questionIds) : []),
    [completedSession, resolveQuestions]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {!isEmbed && (
        <Header
          activeView={view}
          onNavigateHome={handleNavigateHome}
          onOpenEmbedModal={() => setEmbedModalOpen(true)}
        />
      )}

      <div className="flex-1">
        {view === 'landing' && (
          <LandingView
            isEmbed={isEmbed}
            savedSession={savedSession}
            attempts={attempts}
            onStartQuiz={startQuiz}
            onResumeSession={handleResumeSession}
            onDiscardSession={handleDiscardSession}
            onClearHistory={handleClearHistory}
            onOpenEmbedModal={() => setEmbedModalOpen(true)}
          />
        )}

        {view === 'quiz' && activeSession && activeQuestions.length > 0 && (
          <QuizStage
            session={activeSession}
            questions={activeQuestions}
            onUpdateSession={setActiveSession}
            onSubmitQuiz={handleSubmitQuiz}
            onExitToHome={() => handleNavigateHome('chapters')}
          />
        )}

        {view === 'results' && completedSession && completedQuestions.length > 0 && (
          <ResultsView
            session={completedSession}
            questions={completedQuestions}
            timeSpentSeconds={completedDuration}
            onRetakeMissed={handleRetakeMissed}
            onStartNewQuiz={() => handleNavigateHome('chapters')}
          />
        )}
      </div>

      {!isEmbed && (
        <footer className="no-print border-t border-slate-200 bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>
              Class 10 CBSE Biology · 5 Chapters · 500 NCERT &amp; Board PYQ
              MCQs
            </p>
            <button
              type="button"
              onClick={() => setEmbedModalOpen(true)}
              className="text-emerald-700 hover:text-emerald-800 font-medium cursor-pointer"
            >
              Get Website / WordPress / Blogger Link
            </button>
          </div>
        </footer>
      )}

      <EmbedModal
        isOpen={embedModalOpen}
        onClose={() => setEmbedModalOpen(false)}
      />
    </div>
  );
}
