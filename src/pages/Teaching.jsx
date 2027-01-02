import React, { useMemo, useState } from 'react';
import coursesData from '../data/courses.json';
import CourseDetail from './CourseDetail';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Code2,
  Copy,
  FileText,
  Download,
  Layers,
  Terminal,
  GraduationCap,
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

function parseHours(durationStr) {
  if (!durationStr) return 0;
  const match = String(durationStr).match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

export default function Teaching({ onBackToHome, courseSlug, onNavigateToCourse }) {
  const [copiedId, setCopiedId] = useState(null);
  const [selectedPartForCourse, setSelectedPartForCourse] = useState('all');

  const selectedCourse = courseSlug
    ? coursesData.find((c) => c.slug === courseSlug || c.id === courseSlug)
    : null;

  const stats = useMemo(() => {
    const totalCourses = coursesData.length;
    const totalParts = coursesData.reduce((sum, c) => sum + (c.parts?.length ?? 0), 0);
    const totalSessions = coursesData.reduce((sum, c) => sum + (c.sessions?.length ?? 0), 0);
    const totalHours = coursesData.reduce((sum, c) => sum + parseHours(c.duration), 0);
    const totalNotebooks = coursesData.reduce(
      (sum, c) => sum + (c.sessions?.filter((s) => s.notebook?.url || s.notebook?.colab).length ?? 0),
      0
    );

    return { totalCourses, totalParts, totalSessions, totalHours, totalNotebooks };
  }, []);

  const handleSelectCourse = (slug, partNumber = 'all') => {
    setSelectedPartForCourse(partNumber);
    if (onNavigateToCourse) {
      onNavigateToCourse(slug);
    }
  };

  const handleCopyClone = async (course) => {
    if (!course.githubUrl) return;
    const cmd = `git clone ${course.githubUrl}.git`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(course.id);
      setTimeout(() => setCopiedId((prev) => (prev === course.id ? null : prev)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  if (courseSlug) {
    return (
      <CourseDetail
        key={`${courseSlug}-${selectedPartForCourse}`}
        course={selectedCourse}
        initialPart={selectedPartForCourse}
        onBackToTeaching={() => handleSelectCourse(null, 'all')}
        onBackToHome={onBackToHome}
      />
    );
  }

  return (
    <div className="py-6 sm:py-12 lg:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <button
            onClick={onBackToHome}
            type="button"
            className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer group p-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            <span>RETURN TO BASE (HOME)</span>
          </button>
        </div>

        {/* Page Header */}
        <header className="flex flex-col items-start mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 dark:bg-cyan-950/40 border border-cyan-500/20 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs font-mono font-medium mb-4 backdrop-blur-sm">
            <BookOpen className="w-4 h-4 text-cyan-500" />
            <span>OPEN COURSEWARE &amp; LAB SERIES</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3">
            Teaching &amp; <span className="cosmos-text-gradient">Courses</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
            Structured, hands-on courses built around open lecture slides, lab guide PDFs, and runnable notebooks you can launch straight in Colab.
          </p>
        </header>

        {/* Summary Stats Strip */}
        <section aria-label="Teaching overview metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-10 sm:mb-12">
          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Courses
              </span>
              <GraduationCap className="w-4 h-4 text-sky-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono">
              {String(stats.totalCourses).padStart(2, '0')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Open-source tracks</p>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Modules
              </span>
              <Layers className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono">
              {String(stats.totalParts).padStart(2, '0')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Structured parts</p>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Sessions
              </span>
              <Code2 className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono">
              {String(stats.totalSessions).padStart(2, '0')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {stats.totalNotebooks} runnable notebooks
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Content
              </span>
              <Clock className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono">
              ~{stats.totalHours}h
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Guided labs &amp; lectures</p>
          </div>
        </section>

        {/* Featured Course Cards */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Featured {coursesData.length === 1 ? 'Course' : 'Courses'}
            </h2>
            <div className="h-px flex-grow bg-slate-200/80 dark:bg-slate-800/80" />
          </div>

          {coursesData.map((course) => {
            const sessionCount = course.sessions?.length ?? 0;
            const partCount = course.parts?.length ?? 0;
            const slidesCount = course.sessions?.filter((s) => s.slides?.url).length ?? 0;
            const pdfCount = course.sessions?.filter((s) => s.labPdf?.url).length ?? 0;
            const colabCount = course.sessions?.filter((s) => s.notebook?.colab).length ?? 0;

            return (
              <article
                key={course.id}
                className="glass-card rounded-2xl overflow-hidden group relative"
              >
                {/* Top cosmic accent line */}
                <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 opacity-85" />

                <div className="p-6 sm:p-8">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    {/* Left Content */}
                    <div className="flex-1 min-w-0 space-y-5">
                      {/* Badges row */}
                      <div className="flex flex-wrap items-center gap-2">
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

                      {/* Title & description */}
                      <div>
                        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2.5">
                          <button
                            type="button"
                            onClick={() => handleSelectCourse(course.slug, 'all')}
                            className="text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
                          >
                            {course.title}
                          </button>
                        </h3>
                        {course.tagline && (
                          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                            {course.tagline}
                          </p>
                        )}
                        {course.summary && (
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-3xl mt-2">
                            {course.summary}
                          </p>
                        )}
                      </div>

                      {/* Clickable parts roadmap */}
                      {course.parts?.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                          {course.parts.map((part) => {
                            const count = (course.sessions ?? []).filter(
                              (s) => s.part === part.partNumber
                            ).length;
                            return (
                              <button
                                key={part.partNumber}
                                type="button"
                                onClick={() => handleSelectCourse(course.slug, String(part.partNumber))}
                                className="text-left p-3 rounded-xl bg-slate-50/90 dark:bg-[#070d20]/70 border border-slate-200/80 dark:border-white/[0.07] hover:border-sky-500/40 dark:hover:border-sky-400/40 hover:bg-white dark:hover:bg-[#0c1633] transition-all cursor-pointer group/part"
                              >
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${getPartBadgeClass(
                                      part.partNumber
                                    )}`}
                                  >
                                    PART {String(part.partNumber).padStart(2, '0')}
                                  </span>
                                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                                    {count} {count === 1 ? 'session' : 'sessions'}
                                  </span>
                                </div>
                                <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover/part:text-sky-600 dark:group-hover/part:text-sky-300 transition-colors">
                                  {part.title}
                                </div>
                                {part.description && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                                    {part.description}
                                  </p>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Stack chips */}
                      {course.stack?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {course.stack.map((tool) => (
                            <span
                              key={tool}
                              className="px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-300"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right Side Summary Panel & CTAs */}
                    <div className="lg:w-64 shrink-0 flex flex-col gap-3 p-4 rounded-xl bg-slate-50/90 dark:bg-[#070d20]/80 border border-slate-200/80 dark:border-white/[0.07]">
                      <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200/80 dark:border-slate-800/80">
                        Included Materials
                      </div>

                      <dl className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-indigo-500" />
                            Modules / Sessions
                          </dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                            {partCount} / {sessionCount}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-sky-500" />
                            Slide Decks
                          </dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                            {slidesCount}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Download className="w-3.5 h-3.5 text-purple-500" />
                            Lab Guide PDFs
                          </dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                            {pdfCount}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                            Colab Notebooks
                          </dt>
                          <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                            {colabCount}
                          </dd>
                        </div>
                      </dl>

                      <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => handleSelectCourse(course.slug, 'all')}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors cursor-pointer"
                        >
                          <span>Open course</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        </button>

                        {course.githubUrl && (
                          <div className="grid grid-cols-2 gap-2">
                            <a
                              href={course.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500/40 dark:hover:border-sky-400/40 transition-colors"
                            >
                              <GithubIcon className="w-3.5 h-3.5 fill-current" />
                              <span>Repo</span>
                              <ArrowUpRight className="w-3 h-3 opacity-60" />
                            </a>

                            <button
                              type="button"
                              onClick={() => handleCopyClone(course)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-xs font-mono text-slate-600 dark:text-slate-300 hover:border-sky-500/40 dark:hover:border-sky-400/40 transition-colors cursor-pointer"
                              title={`Copy: git clone ${course.githubUrl}.git`}
                            >
                              {copiedId === course.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Clone</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
