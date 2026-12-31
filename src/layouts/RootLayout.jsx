import React from 'react';
import Navbar from '../components/Navbar';
import SpaceBackground from '../components/SpaceBackground';

export default function RootLayout({ children, activePage, onNavigate }) {
  const isHome = activePage === 'home';

  return (
    <div 
      className="relative min-h-dvh flex flex-col overflow-x-clip selection:bg-cyan-500/30 selection:text-cyan-200"
    >
      {/* Background Starlight & Ambient Nebula */}
      <SpaceBackground />

      {/* Navigation Header */}
      <Navbar activePage={activePage} onNavigate={onNavigate} />

      {/* Main Page Area */}
      <main 
        className={`relative z-10 flex-grow ${
          isHome 
            ? 'flex items-center justify-center pt-20 pb-8 sm:pt-24 sm:pb-10 lg:pt-20 lg:pb-8' 
            : 'pt-20 pb-16'
        }`}
      >
        {children}
      </main>
    </div>
  );
}
