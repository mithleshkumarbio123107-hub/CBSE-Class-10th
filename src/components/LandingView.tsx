import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Clock,
  Dna,
  Flower2,
  Globe2,
  HeartPulse,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import heroIllustration from '../assets/images/hero_life_processes_biology_1796703154302.jpg';
import {
  CHAPTERS,
  DIFFICULTIES,
  filterChapterQuestions,
  getChapterMeta,
  getChapterStats,
  getPortalStats,
} from '../data/questionBank';
import type {
  ActiveSession,
  ChapterId,
  Difficulty,
  QuizAttempt,
  QuizConfig,
  QuizMode,
} from '../types/quiz';

const CHAPTER_ICONS: Record<ChapterId, React.ComponentType<{ className?: string }>> = {
  'life-processes': HeartPulse,
  'control-and-coordination': Brain,
  reproduction: Flower2,
  'genetics-and-variation': Dna,
  'our-environment': Globe2,
};

const CHAPTER_THEMES: Record<
  ChapterId,
  {
    iconBox: string;
    primaryBtn: string;
    secondaryBtn: string;
    subtopicHover: string;
    jumpBtn: string;
  }
> = {
  'life-processes': {
    iconBox: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    primaryBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    secondaryBtn: 'text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100 border-emerald-200',
    subtopicHover: 'hover:border-emerald-400 hover:bg-emerald-50/40',
    jumpBtn: 'border-emerald-200 hover:border-emerald-600 hover:bg-emerald-50/60',
  },
  'control-and-coordination': {
    iconBox: 'bg-sky-50 text-sky-700 border-sky-200',
    primaryBtn: 'bg-sky-700 hover:bg-sky-800 text-white',
    secondaryBtn: 'text-sky-800 bg-sky-50/70 hover:bg-sky-100 border-sky-200',
    subtopicHover: 'hover:border-sky-400 hover:bg-sky-50/40',
    jumpBtn: 'border-sky-200 hover:border-sky-600 hover:bg-sky-50/60',
  },
  reproduction: {
    iconBox: 'bg-rose-50 text-rose-700 border-rose-200',
    primaryBtn: 'bg-rose-700 hover:bg-rose-800 text-white',
    secondaryBtn: 'text-rose-800 bg-rose-50/70 hover:bg-rose-100 border-rose-200',
    subtopicHover: 'hover:border-rose-400 hover:bg-rose-50/40',
    jumpBtn: 'border-rose-200 hover:border-rose-600 hover:bg-rose-50/60',
  },
  'genetics-and-variation': {
    iconBox: 'bg-violet-50 text-violet-700 border-violet-200',
    primaryBtn: 'bg-violet-700 hover:bg-violet-800 text-white',
    secondaryBtn: 'text-violet-800 bg-violet-50/70 hover:bg-violet-100 border-violet-200',
    subtopicHover: 'hover:border-violet-400 hover:bg-violet-50/40',
    jumpBtn: 'border-violet-200 hover:border-violet-600 hover:bg-violet-50/60',
  },
  'our-environment': {
    iconBox: 'bg-amber-50 text-amber-800 border-amber-200',
    primaryBtn: 'bg-amber-700 hover:bg-amber-800 text-white',
    secondaryBtn: 'text-amber-900 bg-amber-50/70 hover:bg-amber-100 border-amber-200',
    subtopicHover: 'hover:border-amber-400 hover:bg-amber-50/40',
    jumpBtn: 'border-amber-200 hover:border-amber-600 hover:bg-amber-50/60',
  },
};

interface LandingViewProps {
  isEmbed: boolean;
  savedSession: ActiveSession | null;
  attempts: QuizAttempt[];
  onStartQuiz: (config: QuizConfig) => void;
  onResumeSession: () => void;
  onDiscardSession: () => void;
  onClearHistory: () => void;
  onOpenEmbedModal: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  isEmbed,
  savedSession,
  attempts,
  onStartQuiz,
  onResumeSession,
  onDiscardSession,
  onClearHistory,
  onOpenEmbedModal,
}) => {
  const portalStats = useMemo(() => getPortalStats(), []);
  const chapterStatsMap = useMemo(() => {
    const map = {} as Record<ChapterId, ReturnType<typeof getChapterStats>>;
    for (const c of CHAPTERS) {
      map[c.id] = getChapterStats(c.id);
    }
    return map;
  }, []);

  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Student info & launch mode
  const [studentName, setStudentName] = useState('');
  const [studentRoll, setStudentRoll] = useState('');
  const [quickMode, setQuickMode] = useState<QuizMode>('exam');

  // Custom Test Builder state
  const [selectedChapter, setSelectedChapter] = useState<ChapterId>('life-processes');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [pyqOnly, setPyqOnly] = useState<boolean>(false);
  const [mode, setMode] = useState<QuizMode>('exam');
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(false);
  const [questionLimit, setQuestionLimit] = useState<number>(100);

  const selectedChapterMeta = useMemo(
    () => getChapterMeta(selectedChapter),
    [selectedChapter]
  );

  const matchingCount = useMemo(
    () =>
      filterChapterQuestions(
        selectedChapter,
        topicFilter,
        difficultyFilter,
        pyqOnly
      ).length,
    [selectedChapter, topicFilter, difficultyFilter, pyqOnly]
  );

  const effectiveCount = Math.min(questionLimit, matchingCount);

  const handleSelectCustomChapter = (chapterId: ChapterId) => {
    setSelectedChapter(chapterId);
    setTopicFilter('All');
    setDifficultyFilter('All');
    setPyqOnly(false);
    setQuestionLimit(getChapterStats(chapterId).total);
  };

  const handleTopicChange = (nextTopic: string) => {
    setTopicFilter(nextTopic);
    const nextMax = filterChapterQuestions(
      selectedChapter,
      nextTopic,
      difficultyFilter,
      pyqOnly
    ).length;
    setQuestionLimit(nextMax);
  };

  const handleDifficultyChange = (nextDiff: 'All' | Difficulty) => {
    setDifficultyFilter(nextDiff);
    const nextMax = filterChapterQuestions(
      selectedChapter,
      topicFilter,
      nextDiff,
      pyqOnly
    ).length;
    setQuestionLimit(nextMax);
  };

  const handlePyqOnlyToggle = (nextVal: boolean) => {
    setPyqOnly(nextVal);
    const nextMax = filterChapterQuestions(
      selectedChapter,
      topicFilter,
      difficultyFilter,
      nextVal
    ).length;
    setQuestionLimit(nextMax);
  };

  const launchChapterTest = (
    chapterId: ChapterId,
    options?: { subtopic?: string; onlyPyq?: boolean }
  ) => {
    const subtopic = options?.subtopic ?? 'All';
    const onlyPyq = options?.onlyPyq ?? false;
    const count = filterChapterQuestions(chapterId, subtopic, 'All', onlyPyq).length;
    if (count === 0) return;

    onStartQuiz({
      chapterId,
      studentName: studentName.trim() || 'Student',
      studentRoll: studentRoll.trim(),
      topicFilter: subtopic,
      difficultyFilter: 'All',
      pyqOnly: onlyPyq,
      questionLimit: count,
      mode: quickMode,
      shuffleQuestions: false,
    });
  };

  const handleSubmitCustomStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchingCount === 0) return;
    onStartQuiz({
      chapterId: selectedChapter,
      studentName: studentName.trim() || 'Student',
      studentRoll: studentRoll.trim(),
      topicFilter,
      difficultyFilter,
      pyqOnly,
      questionLimit: effectiveCount,
      mode,
      shuffleQuestions,
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const limitChoices = useMemo(() => {
    if (matchingCount === 0) return [0];
    const base = [15, 25, 50, 75, 100].filter((n) => n < matchingCount);
    return [...base, matchingCount];
  }, [matchingCount]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
      {/* Resume Unfinished Attempt Banner */}
      {savedSession && (
        <section
          aria-label="Resume saved mock test"
          className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Unfinished Mock Test in Progress —{' '}
              {getChapterMeta(savedSession.config.chapterId).title}
            </p>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              {savedSession.config.studentName} ·{' '}
              {Object.keys(savedSession.answers).length} of{' '}
              {savedSession.questionIds.length} answered ·{' '}
              {savedSession.config.mode === 'exam'
                ? 'Mock Exam Mode'
                : 'Practice Mode'}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onDiscardSession}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={onResumeSession}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Resume Test
            </button>
          </div>
        </section>
      )}

      {/* ABOVE-THE-FOLD PORTAL HEADER + INSTANT 5-CHAPTER LAUNCH BAR */}
      <section
        id="overview"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-slate-500 mb-2">
              CBSE Class 10 Science · Complete NCERT Biology · 5 Chapters ·{' '}
              {portalStats.totalQuestions} MCQs · {portalStats.totalPyqs} CBSE PYQs
            </p>
            <h1
              className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight mb-3"
              style={{ textWrap: 'balance' }}
            >
              Class 10 Biology Chapter-Wise Mock Tests
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mb-5">
              Choose any of the 5 NCERT Biology chapters below to start a
              100-MCQ board mock test with CBSE Previous Year Questions and an
              instant scorecard on submission.
            </p>

            {/* Student Name + Exam/Practice Mode Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Student Name (for Result)"
                aria-label="Student Name"
                className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700 w-56"
              />

              <div
                role="group"
                aria-label="Mock test mode"
                className="inline-flex p-1 bg-slate-100 rounded-lg text-xs font-semibold"
              >
                <button
                  type="button"
                  onClick={() => setQuickMode('exam')}
                  className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    quickMode === 'exam'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mock Exam (Result at Submit)
                </button>
                <button
                  type="button"
                  onClick={() => setQuickMode('practice')}
                  className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    quickMode === 'practice'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Practice (Instant Answer)
                </button>
              </div>

              {!isEmbed && (
                <button
                  type="button"
                  onClick={onOpenEmbedModal}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Website / WordPress Link
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[190px] max-h-[240px] rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
              {!heroImgFailed ? (
                <img
                  src={heroIllustration}
                  alt="Scientific biology illustration covering plant vascular structure, lung alveoli, heart circulation, and nephron"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <BookOpen className="w-8 h-8 text-emerald-700 mb-2" />
                  <p className="text-sm font-semibold text-slate-800">
                    5 Chapters · 500 MCQs
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ALL 5 CHAPTER BUTTONS IMMEDIATELY VISIBLE ABOVE THE FOLD */}
        <div className="pt-5 border-t border-slate-200">
          <p className="text-xs font-semibold text-slate-500 mb-3">
            Quick Start — Click Any Chapter to Open Its 100-MCQ Mock Test
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {CHAPTERS.map((chapter) => {
              const Icon = CHAPTER_ICONS[chapter.id];
              const theme = CHAPTER_THEMES[chapter.id];
              const stats = chapterStatsMap[chapter.id];

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => launchChapterTest(chapter.id)}
                  className={`text-left p-3.5 rounded-xl border bg-white transition-colors cursor-pointer flex flex-col justify-between gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${theme.jumpBtn}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${theme.iconBox}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-[var(--font-mono)] font-semibold text-slate-500 tabular-nums">
                      {stats.total} MCQs
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      {chapter.number}. {chapter.shortTitle}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {stats.pyqCount} CBSE PYQs
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION-WISE ALL 5 BIOLOGY CHAPTERS */}
      <section id="chapters" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              All 5 Biology Chapters (Section-Wise Mock Tests)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Each chapter section includes a full 100-MCQ Mock Test, a
              dedicated CBSE PYQ test, and 4 subtopic practice sets.
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums shrink-0">
            Total Bank: {portalStats.totalQuestions} MCQs · {portalStats.totalPyqs}{' '}
            CBSE PYQs
          </span>
        </div>

        <div className="space-y-6">
          {CHAPTERS.map((chapter) => {
            const cStats = chapterStatsMap[chapter.id];
            const Icon = CHAPTER_ICONS[chapter.id];
            const theme = CHAPTER_THEMES[chapter.id];

            return (
              <article
                key={chapter.id}
                id={`chapter-${chapter.id}`}
                className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5"
              >
                {/* Chapter Header Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-slate-200">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${theme.iconBox}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 tabular-nums mb-1">
                        {chapter.ncertChapter} · {cStats.total} MCQs ·{' '}
                        {cStats.pyqCount} CBSE Board PYQs · Easy{' '}
                        {cStats.byDifficulty.Easy} / Moderate{' '}
                        {cStats.byDifficulty.Moderate} / Difficult{' '}
                        {cStats.byDifficulty.Difficult}
                      </p>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                        Chapter {chapter.number}: {chapter.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                        {chapter.description}
                      </p>
                    </div>
                  </div>

                  {/* Primary Chapter Action Buttons */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => launchChapterTest(chapter.id)}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${theme.primaryBtn}`}
                    >
                      <Play className="w-4 h-4 shrink-0" />
                      Start {cStats.total}-MCQ Mock Test
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        launchChapterTest(chapter.id, { onlyPyq: true })
                      }
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${theme.secondaryBtn}`}
                    >
                      <Award className="w-4 h-4 shrink-0" />
                      CBSE PYQs ({cStats.pyqCount})
                    </button>
                  </div>
                </div>

                {/* 4 Subtopic Section Buttons Inside This Chapter */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-3">
                    Practice Specific Section from {chapter.shortTitle}:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {chapter.subtopics.map((subtopic, sIdx) => {
                      const subCount = cStats.byTopic[subtopic] ?? 25;
                      return (
                        <button
                          key={subtopic}
                          type="button"
                          onClick={() =>
                            launchChapterTest(chapter.id, { subtopic })
                          }
                          className={`text-left p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 transition-colors cursor-pointer flex items-center justify-between gap-3 ${theme.subtopicHover}`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs text-slate-500 tabular-nums">
                              Section {chapter.number}.{sIdx + 1} · {subCount}{' '}
                              MCQs
                            </div>
                            <div className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                              {subtopic}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Custom Test Builder Section */}
      <section
        id="quiz-setup"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Custom Chapter Test Builder
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Fine-tune any chapter by difficulty tier, subtopic, CBSE PYQ
              filter, or custom question count.
            </p>
          </div>
          <div className="text-sm font-medium text-slate-600 tabular-nums shrink-0">
            Matching questions:{' '}
            <span className="font-semibold text-slate-900 font-[var(--font-mono)]">
              {effectiveCount}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmitCustomStart} className="mt-6 space-y-6">
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              1. Select Chapter
            </span>
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
              {CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSelectCustomChapter(ch.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedChapter === ch.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {ch.number}. {ch.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="student-name"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Student Name
              </label>
              <input
                id="student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>
            <div>
              <label
                htmlFor="student-roll"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Roll Number / Section (Optional)
              </label>
              <input
                id="student-roll"
                type="text"
                value={studentRoll}
                onChange={(e) => setStudentRoll(e.target.value)}
                placeholder="e.g. Class 10-A · Roll 14"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              2. Subtopic ({selectedChapterMeta.title})
            </span>
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit max-w-full">
              <button
                type="button"
                onClick={() => handleTopicChange('All')}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  topicFilter === 'All'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Subtopics
              </button>
              {selectedChapterMeta.subtopics.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => handleTopicChange(sub)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    topicFilter === sub
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <span className="block text-sm font-medium text-slate-800 mb-2">
                3. Difficulty Level
              </span>
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit max-w-full">
                <button
                  type="button"
                  onClick={() => handleDifficultyChange('All')}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    difficultyFilter === 'All'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Levels
                </button>
                {DIFFICULTIES.map((diff) => {
                  const cnt = filterChapterQuestions(
                    selectedChapter,
                    topicFilter,
                    diff,
                    pyqOnly
                  ).length;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => handleDifficultyChange(diff)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        difficultyFilter === diff
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {diff} ({cnt})
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800 mb-2">
                4. Assessment Mode
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('exam')}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'exam'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Timed Exam Mode
                </button>
                <button
                  type="button"
                  onClick={() => setMode('practice')}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'practice'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Practice (Instant Key)
                </button>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="question-limit"
                  className="text-sm font-medium text-slate-700 whitespace-nowrap"
                >
                  Questions:
                </label>
                <select
                  id="question-limit"
                  value={effectiveCount}
                  onChange={(e) => setQuestionLimit(Number(e.target.value))}
                  disabled={matchingCount === 0}
                  className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-900 tabular-nums focus:outline-none focus:border-emerald-700"
                >
                  {limitChoices.map((num) => (
                    <option key={num} value={num}>
                      {num === matchingCount ? `All ${num}` : `${num} questions`}
                    </option>
                  ))}
                </select>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={pyqOnly}
                  onChange={(e) => handlePyqOnlyToggle(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-emerald-700"
                />
                CBSE PYQs Only
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={shuffleQuestions}
                  onChange={(e) => setShuffleQuestions(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-emerald-700"
                />
                Shuffle order
              </label>

              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {mode === 'exam'
                  ? `Time limit: ${effectiveCount} min`
                  : 'Untimed stopwatch'}
              </span>
            </div>

            <button
              type="submit"
              disabled={matchingCount === 0}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start {effectiveCount}-MCQ Test
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </section>

      {/* Past Scores History Table */}
      <section id="past-scores" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Recent Mock Test Scores
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Student results across all 5 Biology chapters are saved locally on
              this device.
            </p>
          </div>
          {attempts.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>
          )}
        </div>

        {attempts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-slate-800">
              No completed mock tests yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Click any chapter button above to take a 100-MCQ mock test and
              view your scorecard here.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Chapter</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4 text-right">Score</th>
                  <th className="py-3 px-4 text-right">Accuracy</th>
                  <th className="py-3 px-4 text-right">Time</th>
                  <th className="py-3 px-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {attempts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {a.studentName}
                      {a.studentRoll ? (
                        <span className="text-xs text-slate-500 font-normal ml-2">
                          ({a.studentRoll})
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {a.chapterTitle || 'Life Processes'}
                      {a.pyqOnly ? (
                        <span className="text-xs text-sky-700 ml-1.5">
                          · PYQs
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {a.mode === 'exam' ? 'Exam' : 'Practice'}
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] font-medium text-slate-900">
                      {a.correctCount}/{a.totalQuestions}
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] font-semibold text-emerald-700">
                      {a.accuracy}%
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] text-slate-600">
                      {formatDuration(a.timeSpentSeconds)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-500">
                      {new Date(a.dateIso).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
