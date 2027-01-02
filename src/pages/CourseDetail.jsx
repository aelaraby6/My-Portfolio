import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Download,
  FileText,
  Layers,
  LayoutList,
  Link2,
  RotateCcw,
  Search,
  Table2,
  Terminal,
  X,
} from 'lucide-react';
import { GithubIcon } from '../components/Icons';

const PART_BADGE_STYLES = [
  'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
  'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25',
  'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
];

function getPartBadgeClass(partNumber) {
  return PART_BADGE_STYLES[(Math.max(partNumber, 1) - 1) % PART_BADGE_STYLES.length];
}

export default function CourseDetail({
  course,
  initialPart = 'all',
  onBackToTeaching,
  onBackToHome,
}) {
  const [activePart, setActivePart] = useState(initialPart || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [copiedClone, setCopiedClone] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const parts = useMemo(() => course?.parts ?? [], [course]);
  const sessions = useMemo(() => course?.sessions ?? [], [course]);

  useEffect(() => {
    if (initialPart && initialPart !== 'all') {
      const timer = setTimeout(() => {
        document.getElementById('course-sessions')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [initialPart]);

  const partSummaries = useMemo(() => {
    return parts.map((part) => {
      const partSessions = sessions.filter((s) => s.part === part.partNumber);
      const slidesCount = partSessions.filter((s) => s.slides?.url).length;
      const pdfCount = partSessions.filter((s) => s.labPdf?.url).length;
      const colabCount = partSessions.filter((s) => s.notebook?.colab).length;
      const notebookCount = partSessions.filter((s) => s.notebook?.url).length;
      const rangeLabel =
        partSessions.length > 0
          ? partSessions.length === 1
            ? `S${String(partSessions[0].session).padStart(2, '0')}`
            : `S${String(partSessions[0].session).padStart(2, '0')}–S${String(
                partSessions[partSessions.length - 1].session
              ).padStart(2, '0')}`
          : '—';

      return {
        part,
        count: partSessions.length,
        slidesCount,
        pdfCount,
        colabCount,
        notebookCount,
        rangeLabel,
      };
    });
  }, [parts, sessions]);

  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (activePart !== 'all' && s.part !== Number(activePart)) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        `session ${s.session}`,
        s.topic,
        s.description,
        s.slides?.name,
        s.labPdf?.name,
        s.notebook?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [activePart, searchQuery, sessions]);

  const groupedSessions = useMemo(() => {
    if (parts.length === 0) {
      return [{ part: null, items: filteredSessions }];
    }

    const relevantParts =
      activePart === 'all'
        ? parts
        : parts.filter((p) => p.partNumber === Number(activePart));

    return relevantParts
      .map((part) => ({
        part,
        items: filteredSessions.filter((s) => s.part === part.partNumber),
      }))
      .filter((group) => group.items.length > 0);
  }, [activePart, parts, filteredSessions]);

  const resourceTotals = useMemo(() => {
    const slides = filteredSessions.filter((s) => s.slides?.url).length;
    const pdfs = filteredSessions.filter((s) => s.labPdf?.url).length;
    const notebooks = filteredSessions.filter((s) => s.notebook?.url).length;
    const colab = filteredSessions.filter((s) => s.notebook?.colab).length;
    return { slides, pdfs, notebooks, colab };
  }, [filteredSessions]);

  const overallColabCount = useMemo(
    () => sessions.filter((s) => s.notebook?.colab).length,
    [sessions]
  );

  const overallMaterialsCount = useMemo(
    () =>
      sessions.reduce((sum, s) => {
        return (
          sum +
          (s.slides?.url ? 1 : 0) +
          (s.labPdf?.url ? 1 : 0) +
          (s.notebook?.url ? 1 : 0)
        );
      }, 0),
    [sessions]
  );

  if (!course) {
    return (
      <div className="py-24 px-4 text-center">
        <div className="glass-card max-w-md mx-auto rounded-2xl p-8">
          <p className="text-slate-600 dark:text-slate-400 mb-5">Course not found.</p>
          <button
            type="button"
            onClick={onBackToTeaching}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-medium hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Teaching</span>
          </button>
        </div>
      </div>
    );
  }

  const cloneCommand = course.githubUrl ? `git clone ${course.githubUrl}.git` : '';

  const handleCopyClone = async () => {
    if (!cloneCommand) return;
    try {
      await navigator.clipboard.writeText(cloneCommand);
      setCopiedClone(true);
      setTimeout(() => setCopiedClone(false), 1800);
    } catch {
      setCopiedClone(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const scrollToSessions = () => {
    document.getElementById('course-sessions')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToPart = (partNumber) => {
    setActivePart(String(partNumber));
    setSearchQuery('');
    scrollToSessions();
  };

  const handleResetFilters = () => {
    setActivePart('all');
    setSearchQuery('');
  };

  const summaryText = course.summary || course.overview;
  const outcomes = course.outcomes || [];
  const prerequisites = course.prerequisites || [];
  const stack = course.stack || [];

  const getPartByNumber = (num) => parts.find((p) => p.partNumber === num);

  return (
    <div className="py-6 sm:py-12 lg:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-7 sm:mb-8"
        >
          <button
            type="button"
            onClick={onBackToHome}
            className="hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
          >
            HOME
          </button>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <button
            type="button"
            onClick={onBackToTeaching}
            className="hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
          >
            TEACHING
          </button>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <span className="text-slate-900 dark:text-slate-200 truncate max-w-[260px] sm:max-w-none">
            {course.title}
          </span>
        </nav>

        {/* Hero Panel */}
        <header className="glass-panel rounded-2xl overflow-hidden mb-8 sm:mb-10">
          <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 opacity-90" />

          <div className="p-6 sm:p-8 lg:p-10">
            {/* Metadata pills */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {course.category && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                  {course.category}
                </span>
              )}
              {course.level && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/70">
                  {course.level}
                </span>
              )}
              {course.duration && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/70">
                  <Clock className="w-3 h-3" />
                  {course.duration}
                </span>
              )}
              {course.runtime && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  <Terminal className="w-3 h-3" />
                  {course.runtime}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1] mb-4">
              {course.title}
            </h1>

            {course.tagline && (
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed mb-7">
                {course.tagline}
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 mb-7">
              {course.githubUrl && (
                <a
                  href={course.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors"
                >
                  <GithubIcon className="w-4 h-4 fill-current" />
                  <span>GitHub repo</span>
                  <ArrowUpRight className="w-4 h-4 opacity-75" />
                </a>
              )}

              {sessions.length > 0 && (
                <button
                  type="button"
                  onClick={scrollToSessions}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 text-sm font-medium hover:border-sky-500/50 dark:hover:border-sky-400/50 transition-colors cursor-pointer"
                >
                  <Table2 className="w-4 h-4 text-sky-500" />
                  <span>Jump to syllabus</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.09] text-xs font-mono text-slate-600 dark:text-slate-300 hover:border-sky-500/40 dark:hover:border-sky-400/40 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Link copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Copy link</span>
                  </>
                )}
              </button>
            </div>

            {/* Clone bar + KPI row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch pt-6 border-t border-slate-200/80 dark:border-white/[0.08]">
              {cloneCommand && (
                <div className="lg:col-span-6 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-100/90 dark:bg-[#050a18]/90 border border-slate-200/90 dark:border-white/[0.08]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs text-sky-600 dark:text-sky-400 shrink-0">
                      $
                    </span>
                    <code className="text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
                      {cloneCommand}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyClone}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] font-mono text-slate-700 dark:text-slate-200 hover:border-sky-500/40 transition-colors cursor-pointer"
                    title={`Copy: ${cloneCommand}`}
                  >
                    {copiedClone ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div
                className={`${
                  cloneCommand ? 'lg:col-span-6' : 'lg:col-span-12'
                } grid grid-cols-2 sm:grid-cols-4 gap-2.5`}
              >
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-[#070d20]/75 border border-slate-200/80 dark:border-white/[0.07]">
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Parts
                  </div>
                  <div className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                    {parts.length || 1}
                  </div>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-[#070d20]/75 border border-slate-200/80 dark:border-white/[0.07]">
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Sessions
                  </div>
                  <div className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                    {sessions.length}
                  </div>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-[#070d20]/75 border border-slate-200/80 dark:border-white/[0.07]">
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Files
                  </div>
                  <div className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                    {overallMaterialsCount}
                  </div>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-[#070d20]/75 border border-slate-200/80 dark:border-white/[0.07]">
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Colab
                  </div>
                  <div className="text-lg font-bold font-mono text-cyan-600 dark:text-cyan-400 mt-0.5">
                    {overallColabCount}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Course Overview & Setup Grid */}
        {(summaryText || outcomes.length > 0 || stack.length > 0 || prerequisites.length > 0) && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-10 sm:mb-12">
            {(summaryText || outcomes.length > 0) && (
              <div className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-7 space-y-6">
                {summaryText && (
                  <div>
                    <h2 className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 mb-3">
                      About This Course
                    </h2>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                      {summaryText}
                    </p>
                  </div>
                )}

                {outcomes.length > 0 && (
                  <div className={summaryText ? 'pt-5 border-t border-slate-200/80 dark:border-white/[0.07]' : ''}>
                    <h2 className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 mb-3.5">
                      What You&apos;ll Build &amp; Cover
                    </h2>
                    <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                      {outcomes.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {(stack.length > 0 || prerequisites.length > 0) && (
              <aside className="lg:col-span-5 glass-card rounded-2xl p-6 sm:p-7 space-y-6">
                {stack.length > 0 && (
                  <div>
                    <h2 className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 mb-3">
                      Tools &amp; Stack
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {stack.map((tool) => (
                        <span
                          key={tool}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100/90 dark:bg-[#070d20]/85 border border-slate-200/80 dark:border-white/[0.08] text-xs font-mono text-slate-700 dark:text-slate-200"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {prerequisites.length > 0 && (
                  <div className={stack.length > 0 ? 'pt-5 border-t border-slate-200/80 dark:border-white/[0.07]' : ''}>
                    <h2 className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 mb-3">
                      Prerequisites &amp; Setup
                    </h2>
                    <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      {prerequisites.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </aside>
            )}
          </section>
        )}

        {/* Course Structure / Modules Table */}
        {partSummaries.length > 0 && (
          <section className="mb-10 sm:mb-12">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-500" />
                  <span>Course Structure</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Overview of course parts — click Filter to jump directly to a module&apos;s sessions.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {partSummaries.length} {partSummaries.length === 1 ? 'part' : 'parts'} · {sessions.length} sessions
              </span>
            </div>

            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/80 dark:bg-[#070d20]/90 border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-5 font-semibold w-28">Part</th>
                      <th className="py-3.5 px-4 font-semibold">Module &amp; Focus</th>
                      <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Sessions</th>
                      <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Materials</th>
                      <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] text-sm">
                    {partSummaries.map(({ part, count, slidesCount, pdfCount, colabCount, rangeLabel }) => {
                      const isSelected = activePart === String(part.partNumber);
                      return (
                        <tr
                          key={part.partNumber}
                          className={`transition-colors ${
                            isSelected
                              ? 'bg-sky-500/[0.07] dark:bg-sky-400/[0.08]'
                              : 'hover:bg-sky-500/[0.04] dark:hover:bg-sky-400/[0.05]'
                          }`}
                        >
                          <td className="py-4 px-5 align-top">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border whitespace-nowrap ${getPartBadgeClass(
                                part.partNumber
                              )}`}
                            >
                              Part {String(part.partNumber).padStart(2, '0')}
                            </span>
                          </td>
                          <td className="py-4 px-4 align-top">
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {part.title}
                            </div>
                            {part.description && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-xl">
                                {part.description}
                              </p>
                            )}
                          </td>
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                              {rangeLabel}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                              {count} {count === 1 ? 'session' : 'sessions'}
                            </div>
                          </td>
                          <td className="py-4 px-4 align-top">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/70">
                                <FileText className="w-3 h-3 text-sky-500" />
                                {slidesCount}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/70">
                                <Download className="w-3 h-3 text-purple-500" />
                                {pdfCount}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
                                <Code2 className="w-3 h-3" />
                                {colabCount} Colab
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleJumpToPart(part.partNumber)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                                isSelected
                                  ? 'bg-sky-500 text-white dark:text-slate-950 border-sky-500'
                                  : 'bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:border-sky-500/50 hover:text-sky-600 dark:hover:text-sky-300'
                              }`}
                            >
                              <span>{isSelected ? 'Viewing' : 'Filter'}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Sessions & Materials Section */}
        {sessions.length > 0 && (
          <section id="course-sessions" className="scroll-mt-24">
            {/* Section Title */}
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Syllabus &amp; Session Materials
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Slides, lab guide PDFs, GitHub notebooks, and one-click Colab links for every session.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Showing {filteredSessions.length} of {sessions.length} sessions
              </span>
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
              {/* Part Segmented Filter */}
              {parts.length > 1 ? (
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-slate-100/90 dark:bg-[#0d111a]/85 border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-md max-w-full">
                  <button
                    type="button"
                    onClick={() => setActivePart('all')}
                    className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                      activePart === 'all'
                        ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm border border-slate-200/80 dark:border-sky-400/25'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    All ({sessions.length})
                  </button>
                  {partSummaries.map(({ part, count }) => {
                    const isActive = activePart === String(part.partNumber);
                    return (
                      <button
                        key={part.partNumber}
                        type="button"
                        onClick={() => setActivePart(String(part.partNumber))}
                        className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm border border-slate-200/80 dark:border-sky-400/25'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        Part {part.partNumber} ({count})
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div />
              )}

              {/* Search + View Toggle */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search sessions or files..."
                    aria-label="Search sessions"
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-white/85 dark:bg-[#070d20]/85 border border-slate-200/90 dark:border-white/[0.09] text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500/70 dark:focus:border-sky-400/70 focus:ring-2 focus:ring-sky-500/15 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Table / List View Toggle */}
                <div
                  role="group"
                  aria-label="Session view mode"
                  className="inline-flex items-center p-1 rounded-xl bg-slate-100/90 dark:bg-[#0d111a]/85 border border-slate-200/80 dark:border-white/[0.08] shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      viewMode === 'table'
                        ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Table2 className="w-3.5 h-3.5" />
                    <span>Table</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <LayoutList className="w-3.5 h-3.5" />
                    <span>Cards</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Empty State */}
            {filteredSessions.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  No sessions match your current filter.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset filters</span>
                </button>
              </div>
            ) : viewMode === 'table' ? (
              /* Structured Syllabus Table */
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100/80 dark:bg-[#070d20]/90 border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                        <th className="py-3.5 pl-5 pr-3 font-semibold w-14">#</th>
                        {parts.length > 0 && (
                          <th className="py-3.5 px-3 font-semibold w-24">Part</th>
                        )}
                        <th className="py-3.5 px-4 font-semibold">Topic &amp; Summary</th>
                        <th className="py-3.5 px-3 font-semibold text-center whitespace-nowrap">Slides</th>
                        <th className="py-3.5 px-3 font-semibold text-center whitespace-nowrap">Lab PDF</th>
                        <th className="py-3.5 px-3 font-semibold text-center whitespace-nowrap">Notebook</th>
                        <th className="py-3.5 pl-3 pr-5 font-semibold text-right whitespace-nowrap">Run</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06] text-sm">
                      {filteredSessions.map((session) => {
                        const partInfo = getPartByNumber(session.part);
                        return (
                          <tr
                            key={session.session}
                            className="hover:bg-sky-500/[0.04] dark:hover:bg-sky-400/[0.05] transition-colors group"
                          >
                            <td className="py-4 pl-5 pr-3 align-top font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                              {String(session.session).padStart(2, '0')}
                            </td>

                            {parts.length > 0 && (
                              <td className="py-4 px-3 align-top whitespace-nowrap">
                                <span
                                  title={partInfo?.title || `Part ${session.part}`}
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${getPartBadgeClass(
                                    session.part
                                  )}`}
                                >
                                  Part {String(session.part).padStart(2, '0')}
                                </span>
                              </td>
                            )}

                            <td className="py-4 px-4 align-top">
                              <div className="font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
                                {session.topic}
                              </div>
                              {session.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-md">
                                  {session.description}
                                </p>
                              )}
                            </td>

                            <td className="py-4 px-3 align-top text-center whitespace-nowrap">
                              {session.slides?.url ? (
                                <a
                                  href={session.slides.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={session.slides.name || 'Lecture slides'}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500/50 dark:hover:border-sky-400/50 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
                                >
                                  <FileText className="w-3.5 h-3.5 text-sky-500" />
                                  <span>PPTX</span>
                                </a>
                              ) : (
                                <span className="text-xs font-mono text-slate-300 dark:text-slate-600">—</span>
                              )}
                            </td>

                            <td className="py-4 px-3 align-top text-center whitespace-nowrap">
                              {session.labPdf?.url ? (
                                <a
                                  href={session.labPdf.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={session.labPdf.name || 'Lab guide PDF'}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500/50 dark:hover:border-purple-400/50 hover:text-purple-600 dark:hover:text-purple-300 transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5 text-purple-500" />
                                  <span>PDF</span>
                                </a>
                              ) : (
                                <span className="text-xs font-mono text-slate-300 dark:text-slate-600">—</span>
                              )}
                            </td>

                            <td className="py-4 px-3 align-top text-center whitespace-nowrap">
                              {session.notebook?.url ? (
                                <a
                                  href={session.notebook.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={session.notebook.name || 'Jupyter notebook'}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 dark:hover:border-indigo-400/50 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                                >
                                  <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                                  <span>ipynb</span>
                                </a>
                              ) : (
                                <span className="text-xs font-mono text-slate-300 dark:text-slate-600">—</span>
                              )}
                            </td>

                            <td className="py-4 pl-3 pr-5 align-top text-right whitespace-nowrap">
                              {session.notebook?.colab ? (
                                <a
                                  href={session.notebook.colab}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Open notebook in Google Colab"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/12 dark:bg-cyan-500/15 border border-cyan-500/30 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 dark:hover:bg-cyan-500/25 transition-colors"
                                >
                                  <span>Colab</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                              ) : (
                                <span className="text-xs font-mono text-slate-300 dark:text-slate-600">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50/90 dark:bg-[#070d20]/70 border-t border-slate-200/80 dark:border-white/[0.08] text-xs font-mono text-slate-500 dark:text-slate-400">
                        <td colSpan={parts.length > 0 ? 7 : 6} className="py-3 px-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span>
                              Showing{' '}
                              <span className="text-slate-900 dark:text-white font-semibold">
                                {filteredSessions.length}
                              </span>{' '}
                              of {sessions.length} sessions
                            </span>
                            <span className="flex flex-wrap items-center gap-3">
                              <span>{resourceTotals.slides} slides</span>
                              <span>·</span>
                              <span>{resourceTotals.pdfs} lab PDFs</span>
                              <span>·</span>
                              <span>{resourceTotals.notebooks} notebooks</span>
                              <span>·</span>
                              <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
                                {resourceTotals.colab} Colab links
                              </span>
                            </span>
                          </div>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ) : (
              /* Grouped Cards View */
              <div className="space-y-8">
                {groupedSessions.map(({ part, items }) => (
                  <div key={part ? part.partNumber : 'all'} className="space-y-3">
                    {part && (
                      <div className="flex flex-wrap items-center gap-3 pb-2 border-b border-slate-200/80 dark:border-white/[0.08]">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${getPartBadgeClass(
                            part.partNumber
                          )}`}
                        >
                          Part {String(part.partNumber).padStart(2, '0')}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          {part.title}
                        </h3>
                        {part.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {part.description}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {items.map((session) => (
                        <article
                          key={session.session}
                          className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#070d20] border border-slate-200/80 dark:border-white/[0.08] font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                              {String(session.session).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                              <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                                {session.topic}
                              </h4>
                              {session.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                  {session.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-white/[0.06]">
                            {session.slides?.url && (
                              <a
                                href={session.slides.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={session.slides.name || 'Lecture slides'}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs text-slate-700 dark:text-slate-200 hover:border-sky-500/50 transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5 text-sky-500" />
                                <span>Slides</span>
                              </a>
                            )}
                            {session.labPdf?.url && (
                              <a
                                href={session.labPdf.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={session.labPdf.name || 'Lab guide PDF'}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs text-slate-700 dark:text-slate-200 hover:border-purple-500/50 transition-colors"
                              >
                                <Download className="w-3.5 h-3.5 text-purple-500" />
                                <span>Lab PDF</span>
                              </a>
                            )}
                            {session.notebook?.url && (
                              <a
                                href={session.notebook.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={session.notebook.name || 'Jupyter notebook'}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 transition-colors"
                              >
                                <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Notebook</span>
                              </a>
                            )}
                            {session.notebook?.colab && (
                              <a
                                href={session.notebook.colab}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open notebook in Google Colab"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/12 dark:bg-cyan-500/15 border border-cyan-500/30 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors ml-auto"
                              >
                                <span>Colab</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Footer Navigation */}
        <footer className="mt-14 pt-8 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToTeaching}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All courses</span>
            </button>
            <button
              type="button"
              onClick={onBackToHome}
              className="text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Return home
            </button>
          </div>

          {course.githubUrl && (
            <a
              href={course.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
            >
              <GithubIcon className="w-3.5 h-3.5 fill-current" />
              <span>View full repository</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </footer>
      </div>
    </div>
  );
}
