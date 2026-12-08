import React from 'react';

interface HeaderProps {
  activeView: 'landing' | 'quiz' | 'results';
  onNavigateHome: (sectionId?: string) => void;
  onOpenEmbedModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigateHome,
  onOpenEmbedModal,
}) => {
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    onNavigateHome(sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-30 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#overview"
          onClick={(e) => handleNavClick(e, 'overview')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-[var(--font-display)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 rounded"
        >
          Class 10 Biology
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#chapters"
            onClick={(e) => handleNavClick(e, 'chapters')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'landing' ? 'text-slate-900' : ''
            }`}
          >
            Chapters
          </a>
          <a
            href="#quiz-setup"
            onClick={(e) => handleNavClick(e, 'quiz-setup')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Custom Test
          </a>
          <a
            href="#past-scores"
            onClick={(e) => handleNavClick(e, 'past-scores')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Past Scores
          </a>
          <a
            href="#overview"
            onClick={(e) => handleNavClick(e, 'overview')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenEmbedModal}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Get Live Link
          </button>
        </div>
      </div>
    </header>
  );
};
