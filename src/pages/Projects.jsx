import React, { useState, useMemo } from 'react';
import ProjectCard from '../components/ProjectCard';
import projectsData from '../data/projects.json';
import { ArrowLeft } from 'lucide-react';

export default function Projects({ onBackToHome }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Web', 'AI & ML', 'Systems', 'Games'];

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projectsData;
    return projectsData.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="py-6 sm:py-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-8">
          <button
            onClick={onBackToHome}
            type="button"
            className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer group p-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            <span>RETURN TO BASE (HOME)</span>
          </button>
        </div>

        {/* Page Header */}
        <div className="mb-10 sm:mb-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-6 h-px bg-slate-400 dark:bg-slate-600" />
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
              Projects
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.05] mb-4">
            Things I&apos;ve built.
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
            Full-stack platforms and low-level systems. Distributed search, Git internals, offline AI tools, and 2D games. Filter by area — use Code for the repo or Live where a demo exists.
          </p>
        </div>

        {/* Section Label */}
        <div className="mb-4">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            All Projects
          </span>
        </div>

        {/* Segmented Filter Pill Bar */}
        <div className="mb-7">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl min-[400px]:rounded-full bg-slate-100/90 dark:bg-[#0d111a]/85 border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-md max-w-full">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white dark:bg-sky-500/20 text-slate-900 dark:text-sky-200 shadow-sm border border-slate-200/80 dark:border-sky-400/25'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Projects 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredProjects.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>

      </div>
    </div>
  );
}
