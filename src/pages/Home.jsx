import React from 'react';
import { 
  GithubIcon, 
  LinkedinIcon, 
  GmailIcon,
  LeetCodeIcon, 
  CodeforcesIcon, 
  HackerRankIcon,
  XIcon, 
  ScholarIcon, 
  KaggleIcon 
} from '../components/Icons';
import Model3D from '../components/Model3D';
import profileData from '../data/profile.json';

export default function Home() {
  const getSocialIcon = (iconName) => {
    const iconClass = "w-4 h-4 text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors";
    switch (iconName) {
      case 'github':
        return <GithubIcon className={iconClass} />;
      case 'linkedin':
        return <LinkedinIcon className={iconClass} />;
      case 'gmail':
        return <GmailIcon className={iconClass} />;
      case 'codeforces':
        return <CodeforcesIcon className={iconClass} />;
      case 'leetcode':
        return <LeetCodeIcon className={iconClass} />;
      case 'hackerrank':
        return <HackerRankIcon className={iconClass} />;
      case 'x':
        return <XIcon className={iconClass} />;
      case 'scholar':
        return <ScholarIcon className={iconClass} />;
      case 'kaggle':
        return <KaggleIcon className={iconClass} />;
      default:
        return null;
    }
  };

  return (
    <section className="relative w-full overflow-x-clip flex items-center justify-center px-4 sm:px-8 md:px-10 lg:px-12 xl:px-16 select-none">
      <div className="max-w-7xl 2xl:max-w-[1440px] w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-10 xl:gap-14 items-center">
          
          {/* Left Column: Big Bold Name, Developer Handles, Quote */}
          <div className="lg:col-span-7 flex flex-col justify-center items-center text-center lg:items-start lg:text-left min-w-0">
            
            {/* Big Bold Headline Name */}
            <h1 className="w-full max-w-full text-[clamp(1.75rem,8.2vw,3.75rem)] md:text-[clamp(3rem,6.5vw,4.5rem)] lg:text-[clamp(2.75rem,5vw,4.5rem)] xl:text-[clamp(3.75rem,5.2vw,5rem)] 2xl:text-[5.25rem] font-black tracking-tight text-slate-900 dark:text-white uppercase leading-[0.98] mb-6 sm:mb-8 lg:mb-10 break-words">
              {profileData.displayName || profileData.name}
            </h1>

            {/* Developer Platform Links */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2.5 sm:gap-x-6 sm:gap-y-3.5 lg:gap-x-7 mb-6 sm:mb-8 lg:mb-10 max-w-xl lg:max-w-none">
              {profileData.socials.map((social, idx) => (
                <a
                  key={idx}
                  href={social.url}
                  target={social.url.startsWith('mailto:') ? '_self' : '_blank'}
                  rel="noopener noreferrer"
                  className="group flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-mono text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors max-w-full"
                >
                  <span className="shrink-0 opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-transform">
                    {getSocialIcon(social.icon)}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors capitalize">
                    {social.name}
                  </span>
                  {social.handle && (
                    <span className="hidden min-[420px]:inline text-slate-500 dark:text-slate-400 truncate max-w-[14rem]">
                      {social.handle}
                    </span>
                  )}
                </a>
              ))}
            </div>

            {/* Subtle Horizontal Divider */}
            <div className="w-full max-w-md lg:max-w-none h-[1px] bg-slate-200 dark:bg-slate-800/80 mb-5 sm:mb-6" />

            {/* Philosophical Quote */}
            <div className="flex items-start justify-center lg:justify-start gap-2.5 text-slate-600 dark:text-slate-400 text-xs sm:text-sm font-mono leading-relaxed max-w-xl mx-auto lg:mx-0">
              <span className="text-cyan-600 dark:text-cyan-400 font-serif text-base leading-none select-none">“</span>
              <div className="text-left">
                <p className="italic text-slate-700 dark:text-slate-300">
                  {profileData.quote?.text}
                </p>
                {profileData.quote?.author && (
                  <div className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    — {profileData.quote.author}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Detective Conan 3D Model */}
          <div className="lg:col-span-5 flex items-center justify-center min-w-0">
            <Model3D />
          </div>

        </div>
      </div>
    </section>
  );
}
