import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Download,
  Code2,
} from 'lucide-react';
import { GithubIcon } from '../components/Icons';

export default function CourseDetail({ course, onBackToTeaching, onBackToHome }) {
  const [activePart, setActivePart] = useState('all');
  const [copiedClone, setCopiedClone] = useState(false);

  const parts = useMemo(() => course?.parts ?? [], [course]);
  const sessions = useMemo(() => course?.sessions ?? [], [course]);

  const groupedSessions = useMemo(() => {
    const visible =
      activePart === 'all'
        ? sessions
        : sessions.filter((s) => s.part === Number(activePart));

    if (parts.length === 0) {
      return [{ part: null, items: visible }];
    }

    const relevantParts =
      activePart === 'all'
        ? parts
        : parts.filter((p) => p.partNumber === Number(activePart));

    return relevantParts
      .map((part) => ({
        part,
        items: visible.filter((s) => s.part === part.partNumber),
      }))
      .filter((group) => group.items.length > 0);
  }, [activePart, parts, sessions]);

  if (!course) {
    return (
      <div className="py-24 px-4 text-center">
        <p className="text-slate-600 dark:text-slate-400 mb-5">Course not found.</p>
        <button
          type="button"
          onClick={onBackToTeaching}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Teaching</span>
        </button>
      </div>
    );
  }

  const handleCopyClone = async () => {
    if (!course.githubUrl) return;
    const cmd = `git clone ${course.githubUrl}.git`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedClone(true);
      setTimeout(() => setCopiedClone(false), 1800);
    } catch {
      setCopiedClone(false);
    }
  };

  const scrollToSessions = () => {
    document.getElementById('course-sessions')?.scrollIntoView({ behavior: 'smooth' });
  };

  const metaItems = [
    course.category,
    course.level,
    sessions.length > 0 ? `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}` : null,
    course.duration,
    course.runtime,
  ].filter(Boolean);

  const summaryText = course.summary || course.overview;
  const outcomes = course.outcomes || [];
  const prerequisites = course.prerequisites || [];
  const stack = course.stack || [];

  return (
    <div className="py-6 sm:py-12 lg:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-8 sm:mb-10">
          <button
            type="button"
            onClick={onBackToHome}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <button
            type="button"
            onClick={onBackToTeaching}
            className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <span>Teaching</span>
          </button>
        </nav>

        {/* Hero Header */}
        <header className="pb-10 border-b border-slate-200 dark:border-slate-800/90">
          {metaItems.length > 0 && (
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-4">
              {metaItems.join(' · ')}
            </p>
          )}

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-4">
            {course.title}
          </h1>

          {course.tagline && (
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed mb-7">
              {course.tagline}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {course.githubUrl && (
              <a
                href={course.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
              >
                <GithubIcon className="w-4 h-4 fill-current" />
                <span>GitHub repo</span>
                <ArrowUpRight className="w-4 h-4 opacity-70" />
              </a>
            )}

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={scrollToSessions}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span>Jump to sessions</span>
              </button>
            )}

            {course.githubUrl && (
              <button
                type="button"
                onClick={handleCopyClone}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                title={`Copy: git clone ${course.githubUrl}.git`}
              >
                {copiedClone ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>git clone</span>
                  </>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Concise Overview / Outcomes / Setup */}
        {(summaryText || outcomes.length > 0 || stack.length > 0 || prerequisites.length > 0) && (
          <section className="py-8 sm:py-10 border-b border-slate-200 dark:border-slate-800/90 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            <div className="md:col-span-7 space-y-6">
              {summaryText && (
                <div>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    About
                  </h2>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {summaryText}
                  </p>
                </div>
              )}

              {outcomes.length > 0 && (
                <div>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    What you&apos;ll build &amp; cover
                  </h2>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {outcomes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 w-1 h-1 rounded-full bg-cyan-500 shrink-0" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <aside className="md:col-span-5 space-y-6">
              {stack.length > 0 && (
                <div>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Stack
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {stack.map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 rounded-md bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {prerequisites.length > 0 && (
                <div>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Prerequisites
                  </h2>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {prerequisites.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </section>
        )}

        {/* Sessions & Materials */}
        {sessions.length > 0 && (
          <section id="course-sessions" className="pt-10 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Sessions
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Slides, lab PDFs, and notebooks for each session.
                </p>
              </div>

              {parts.length > 1 && (
                <div className="flex items-center gap-4 overflow-x-auto border-b border-slate-200 dark:border-slate-800 no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setActivePart('all')}
                    className={`pb-2 text-xs font-mono whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                      activePart === 'all'
                        ? 'border-cyan-500 text-slate-900 dark:text-white font-semibold'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    All ({sessions.length})
                  </button>
                  {parts.map((part) => {
                    const isActive = activePart === String(part.partNumber);
                    return (
                      <button
                        key={part.partNumber}
                        type="button"
                        onClick={() => setActivePart(String(part.partNumber))}
                        className={`pb-2 text-xs font-mono whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                          isActive
                            ? 'border-cyan-500 text-slate-900 dark:text-white font-semibold'
                            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        Part {part.partNumber}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-8">
              {groupedSessions.map(({ part, items }) => (
                <div key={part ? part.partNumber : 'all'}>
                  {part && (
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        <span className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mr-2">
                          0{part.partNumber}
                        </span>
                        {part.title}
                      </h3>
                      {part.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {part.description}
                        </p>
                      )}
                    </div>
                  )}

                  <ul className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
                    {items.map((session) => (
                      <li
                        key={session.session}
                        className="py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-100/50 dark:hover:bg-slate-900/40 -mx-3 px-3 rounded-lg transition-colors"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 pt-1 shrink-0 w-5">
                            {String(session.session).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                              {session.topic}
                            </h4>
                            {session.description && (
                              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                                {session.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-9 lg:pl-0 shrink-0">
                          {session.slides?.url && (
                            <a
                              href={session.slides.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-950 dark:hover:text-white transition-colors"
                              title={session.slides.name || 'Lecture slides'}
                            >
                              <FileText className="w-3.5 h-3.5 text-slate-400" />
                              <span>Slides</span>
                            </a>
                          )}

                          {session.labPdf?.url && (
                            <a
                              href={session.labPdf.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-950 dark:hover:text-white transition-colors"
                              title={session.labPdf.name || 'Lab guide PDF'}
                            >
                              <Download className="w-3.5 h-3.5 text-slate-400" />
                              <span>Lab PDF</span>
                            </a>
                          )}

                          {session.notebook?.url && (
                            <a
                              href={session.notebook.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-950 dark:hover:text-white transition-colors"
                              title={session.notebook.name || 'Jupyter notebook'}
                            >
                              <Code2 className="w-3.5 h-3.5 text-slate-400" />
                              <span>Notebook</span>
                            </a>
                          )}

                          {session.notebook?.colab && (
                            <a
                              href={session.notebook.colab}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-cyan-500/12 dark:bg-cyan-500/15 border border-cyan-500/30 text-xs font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                              title="Open notebook in Google Colab"
                            >
                              <span>Colab</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer back navigation */}
        <div className="mt-14 pt-8 border-t border-slate-200 dark:border-slate-800/90">
          <button
            type="button"
            onClick={onBackToTeaching}
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All courses</span>
          </button>
        </div>
      </div>
    </div>
  );
}
