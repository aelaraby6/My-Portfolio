import React from 'react';
import { ExternalLink, Star } from 'lucide-react';
import { GithubIcon } from './Icons';
import { assetUrl } from '../utils/assetUrl';

export default function ProjectCard({ project }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 hover:border-cyan-500/40 p-5 sm:p-6 flex flex-col sm:flex-row gap-5 group transition-all duration-300 relative h-full">
      
      {/* Subtle top accent gradient */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 opacity-75" />

      {/* Left Thumbnail Frame */}
      {project.image && (
        <div className="relative w-full h-44 sm:w-40 sm:h-32 shrink-0 self-start rounded-xl overflow-hidden bg-slate-950 border border-slate-200/60 dark:border-slate-800/80">
          <img
            src={assetUrl(project.image)}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent pointer-events-none" />
        </div>
      )}

      {/* Right Content Column */}
      <div className="flex flex-col flex-grow min-w-0">
        {/* Header Row: Title + Category/Featured */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
            {project.title}
          </h3>
          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
            {project.featured && (
              <Star
                className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                title="Featured"
              />
            )}
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {project.category}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-slate-600 dark:text-slate-400 text-[13px] leading-relaxed mb-3.5 font-normal line-clamp-5">
          {project.description}
        </p>

        {/* Tech Stack Tags (compact dot-separated row) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-4 text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {project.stack.slice(0, 5).map((tech, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-slate-300 dark:text-slate-600 select-none">•</span>}
              <span>{tech}</span>
            </React.Fragment>
          ))}
          {project.stack.length > 5 && (
            <>
              <span className="text-slate-300 dark:text-slate-600 select-none">•</span>
              <span className="text-slate-400 dark:text-slate-500">+{project.stack.length - 5}</span>
            </>
          )}
        </div>

        {/* Footer Actions: GitHub & Demo Links */}
        <div className="mt-auto flex flex-wrap items-center justify-end gap-2.5">
          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/90 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300/80 dark:border-slate-700/80 text-[11px] font-mono font-semibold uppercase tracking-wide transition-all"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>Code</span>
            </a>
          ) : (
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mr-auto">
              Internal / Private
            </span>
          )}

          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-[11px] font-mono font-semibold uppercase tracking-wide transition-all shadow-md shadow-cyan-600/20 group/demo"
            >
              <span>Live</span>
              <ExternalLink className="w-3 h-3 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5 transition-transform" />
            </a>
          )}
        </div>
      </div>

    </div>
  );
}
