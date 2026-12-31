import React, { useState, useEffect } from 'react';
import { Home, GraduationCap, FolderGit2, Briefcase, Cpu, Mail, BookOpen } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import MusicToggle from './MusicToggle';

export default function Navbar({ activePage, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'skills', label: 'Skills', icon: Cpu },
    { id: 'teaching', label: 'Teaching', icon: BookOpen },
    { id: 'contact', label: 'Contact', icon: Mail },
  ];

  const handleNavClick = (id) => {
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-2.5 sm:pt-4 px-1.5 min-[360px]:px-2 sm:px-3 lg:px-4 pointer-events-none select-none">
      <div className="max-w-full mx-auto flex items-center justify-center pointer-events-auto">
        
        {/* Floating Capsule Header */}
        <div 
          className={`flex items-center max-w-full overflow-x-auto no-scrollbar gap-0.5 sm:gap-1 lg:gap-1.5 p-1 sm:p-1.5 rounded-full backdrop-blur-xl transition-all duration-300 ${
            scrolled
              ? 'bg-white/95 dark:bg-[#151e31]/95 shadow-lg shadow-slate-900/10 dark:shadow-black/40 border border-slate-200/90 dark:border-[#304160]/75'
              : 'bg-white/85 dark:bg-[#172035]/88 shadow-md shadow-slate-900/5 dark:shadow-black/25 border border-slate-200/80 dark:border-[#2a3852]/65'
          }`}
        >
          {/* Navigation Items: All 7 items statically visible across all screen sizes */}
          <nav 
            className="flex items-center gap-0.5 sm:gap-1 md:gap-0.5 lg:gap-1" 
            aria-label="Main Navigation"
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id || activePage?.startsWith(item.id + '/');
              const ItemIcon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`shrink-0 flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#5674a8] focus-visible:outline-none cursor-pointer border ${
                    isActive
                      ? 'w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 min-[400px]:w-auto sm:h-9 min-[400px]:px-3 sm:px-4 md:px-3 lg:px-4 bg-[#e8eef7] dark:bg-[#203252] text-[#162238] dark:text-[#eaeef3] border-[#d3dceb] dark:border-[#2e4369]/60 font-semibold shadow-sm'
                      : 'w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-9 sm:h-9 md:w-auto md:px-2.5 lg:px-3.5 border-transparent text-slate-600 dark:text-[#94a0b5] hover:text-[#162238] dark:hover:text-[#eaeef3] hover:bg-slate-100/90 dark:hover:bg-[#203252]/45 font-medium'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <ItemIcon strokeWidth={1.75} className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 shrink-0" />
                  <span 
                    className={`text-xs sm:text-sm md:text-xs lg:text-sm leading-none whitespace-nowrap tracking-[0.01em] ${
                      isActive ? 'hidden min-[400px]:inline' : 'hidden md:inline'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Subtle Vertical Divider */}
          <div className="w-[1px] h-4 sm:h-5 bg-slate-200/90 dark:bg-[#2b3a55]/75 mx-0.5 sm:mx-1 shrink-0" />

          {/* Controls: Ambient Music & Theme Toggle */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <MusicToggle />
            <ThemeToggle />
          </div>
        </div>

      </div>
    </header>
  );
}
