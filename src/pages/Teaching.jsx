import React from 'react';
import coursesData from '../data/courses.json';
import CourseDetail from './CourseDetail';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { GithubIcon } from '../components/Icons';

export default function Teaching({ onBackToHome, courseSlug, onNavigateToCourse }) {
  const selectedCourse = courseSlug
    ? coursesData.find((c) => c.slug === courseSlug || c.id === courseSlug)
    : null;

  const handleSelectCourse = (slug) => {
    if (onNavigateToCourse) {
      onNavigateToCourse(slug);
    }
  };

  if (courseSlug) {
    return (
      <CourseDetail
        key={courseSlug}
        course={selectedCourse}
        onBackToTeaching={() => handleSelectCourse(null)}
        onBackToHome={onBackToHome}
      />
    );
  }

  return (
    <div className="py-6 sm:py-12 lg:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Back link */}
        <button
          onClick={onBackToHome}
          type="button"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer mb-10"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>

        {/* Header */}
        <header className="mb-12">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">
            Teaching
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
            Hands-on courses and lab series with open slides, guides, and runnable notebooks.
          </p>
        </header>

        {/* Course index */}
        <div className="border-t border-slate-200 dark:border-slate-800/90 divide-y divide-slate-200 dark:divide-slate-800/90">
          {coursesData.map((course) => {
            const sessionCount = course.sessions?.length ?? 0;
            const metaParts = [
              course.category,
              course.level,
              sessionCount > 0 ? `${sessionCount} ${sessionCount === 1 ? 'session' : 'sessions'}` : null,
              course.duration,
            ].filter(Boolean);

            return (
              <article key={course.id} className="py-8 sm:py-10 group">
                <div className="flex flex-col gap-5">
                  {/* Meta row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                    <span>{metaParts.join(' · ')}</span>
                    {course.githubUrl && (
                      <a
                        href={course.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors"
                      >
                        <GithubIcon className="w-3.5 h-3.5 fill-current" />
                        <span>Repository</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                      </a>
                    )}
                  </div>

                  {/* Title & tagline */}
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2.5">
                      <button
                        type="button"
                        onClick={() => handleSelectCourse(course.slug)}
                        className="text-left hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
                      >
                        {course.title}
                      </button>
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                      {course.tagline}
                    </p>
                  </div>

                  {/* Minimal parts strip */}
                  {course.parts?.length > 0 && (
                    <ol className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {course.parts.map((part) => (
                        <li key={part.partNumber} className="flex items-baseline gap-2">
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                            {String(part.partNumber).padStart(2, '0')}
                          </span>
                          <span>{part.title}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {/* Footer row: stack + open CTA */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    {course.stack?.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                        {course.stack.map((tool) => (
                          <span key={tool}>{tool}</span>
                        ))}
                      </div>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => handleSelectCourse(course.slug)}
                      className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
                    >
                      <span>Open course</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
