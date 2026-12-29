import React, { useState } from 'react';
import { ExternalLink, Star } from 'lucide-react';
import { GithubIcon } from './Icons';
import { assetUrl } from '../utils/assetUrl';

export default function ProjectCard({ project, index }) {
  const [imgFailed, setImgFailed] = useState(false);
  const displayNumber = String((index ?? 0) + 1).padStart(2, '0');

  return (
    <div className="rounded-2xl overflow-hidden bg-white/90 dark:bg-[#0d111a]/85 backdrop-blur-md border border-slate-200/80 dark:border-white/[0.08] hover:border-sky-400/50 dark:hover:border-sky-400/35 hover:shadow-lg hover:shadow-sky-500/5 p-4 sm:p-5 flex flex-col gap-3.5 group transition-all duration-300 relative h-full">
      
      {/* Top Row: Thumbnail + Title & Short Description */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Left Square Thumbnail Frame */}
        <div className="relative w-full h-40 sm:w-[96px] sm:h-[96px] shrink-0 self-start rounded-xl overflow-hidden bg-slate-100 dark:bg-[#141923] border border-slate-200/70 dark:border-white/[0.06] flex items-center justify-center">
          {project.image && !imgFailed ? (
            <img
              src={assetUrl(project.image)}
              alt={project.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <span className="font-mono text-2xl font-medium text-slate-400 dark:text-slate-600 select-none">
              {displayNumber}
            </span>
          )}
        </div>

        {/* Right Header + One-Sentence Description */}
        <div className="flex flex-col flex-grow min-w-0">
          {/* Header Row: Title + Meta */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="text-[15px] font-bold text-slate-900 dark:text-white leading-snug group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
              {project.title}
            </h3>
            <div className="flex items-center gap-1 shrink-0 pt-0.5">
              {project.featured && (
                <Star
                  className="w-3 h-3 fill-amber-400 text-amber-400"
                  title="Featured"
                />
              )}
              <span className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 whitespace-nowrap">
                {project.category}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-normal line-clamp-3">
            {project.description}
          </p>
        </div>
      </div>

      {/* Bottom Section: Tech Stack & Actions anchored at the bottom */}
      <div className="mt-auto pt-3 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-col gap-2.5">
        {/* Tech Stack Tags (compact dot-separated row) */}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[9.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-500">
          {project.stack.slice(0, 3).map((tech, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-slate-300 dark:text-slate-700 select-none">•</span>}
              <span>{tech}</span>
            </React.Fragment>
          ))}
          {project.stack.length > 3 && (
            <>
              <span className="text-slate-300 dark:text-slate-700 select-none">•</span>
              <span className="text-slate-400 dark:text-slate-600">+{project.stack.length - 3}</span>
            </>
          )}
        </div>

        {/* Footer Actions: Code & Live Pills */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-transparent dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200 border border-slate-300/80 dark:border-white/15 text-[10.5px] font-mono font-semibold uppercase tracking-wide transition-all"
            >
              <GithubIcon className="w-3 h-3" />
              <span>Code</span>
            </a>
          ) : (
            <span className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-600 mr-auto">
              Private
            </span>
          )}

          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-500 hover:bg-sky-400 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-[10.5px] font-mono font-bold uppercase tracking-wide transition-all shadow-sm shadow-sky-500/20 group/demo"
            >
              <span>Live</span>
              <ExternalLink className="w-2.5 h-2.5 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5 transition-transform" />
            </a>
          )}
        </div>
      </div>

    </div>
  );
}
