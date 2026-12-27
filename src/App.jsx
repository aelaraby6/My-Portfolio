import React, { useState, useEffect, useCallback } from 'react';
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';
import Education from './pages/Education';
import Projects from './pages/Projects';
import Experience from './pages/Experience';
import Skills from './pages/Skills';
import Teaching from './pages/Teaching';
import Contact from './pages/Contact';

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, '');
const VALID_SECTIONS = ['education', 'projects', 'experience', 'skills', 'contact'];

function parseRoute(rawPath) {
  const clean = (rawPath || '').replace(/^#?\/?/, '').replace(/\/+$/, '').toLowerCase().trim();
  if (!clean) return { page: 'home', slug: null };

  const [section, ...rest] = clean.split('/');
  const slug = rest.join('/') || null;

  if (section === 'teaching' || section === 'course') {
    return { page: 'teaching', slug };
  }
  if (VALID_SECTIONS.includes(section)) {
    return { page: section, slug: null };
  }
  return { page: 'home', slug: null };
}

function getRelativePath(pathname) {
  const baseLower = BASE_PATH.toLowerCase();
  if (BASE_PATH && pathname.toLowerCase().startsWith(baseLower)) {
    return pathname.slice(BASE_PATH.length);
  }
  return pathname;
}

function buildUrl(page, slug) {
  const base = BASE_PATH || '';
  if (!page || page === 'home') {
    return `${base}/`;
  }
  return `${base}/${page}${slug ? `/${slug}` : ''}`;
}

function readInitialRoute() {
  if (typeof window === 'undefined') return { page: 'home', slug: null };

  // Migrate legacy hash URLs (e.g. /My-Portfolio/#teaching) cleanly
  if (window.location.hash) {
    const route = parseRoute(window.location.hash);
    const nextUrl = buildUrl(route.page, route.slug);
    window.history.replaceState(null, '', nextUrl);
    return route;
  }

  return parseRoute(getRelativePath(window.location.pathname));
}

export default function App() {
  const [pageState, setPageState] = useState(readInitialRoute);

  useEffect(() => {
    const handlePopState = () => {
      setPageState(parseRoute(getRelativePath(window.location.pathname)));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback((target) => {
    const route = parseRoute(target);
    const nextUrl = buildUrl(route.page, route.slug);

    if (window.location.pathname !== nextUrl || window.location.hash) {
      window.history.pushState(null, '', nextUrl);
    }

    setPageState(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activePageString = pageState.slug ? `${pageState.page}/${pageState.slug}` : pageState.page;

  return (
    <RootLayout activePage={activePageString} onNavigate={handleNavigate}>
      {pageState.page === 'education' && (
        <Education onBackToHome={() => handleNavigate('home')} />
      )}
      {pageState.page === 'projects' && (
        <Projects onBackToHome={() => handleNavigate('home')} />
      )}
      {pageState.page === 'experience' && (
        <Experience onBackToHome={() => handleNavigate('home')} />
      )}
      {pageState.page === 'skills' && (
        <Skills onBackToHome={() => handleNavigate('home')} />
      )}
      {pageState.page === 'teaching' && (
        <Teaching
          onBackToHome={() => handleNavigate('home')}
          courseSlug={pageState.slug}
          onNavigateToCourse={(slug) => {
            handleNavigate(slug ? `teaching/${slug}` : 'teaching');
          }}
        />
      )}
      {pageState.page === 'contact' && (
        <Contact onBackToHome={() => handleNavigate('home')} />
      )}
      {pageState.page === 'home' && <Home />}
    </RootLayout>
  );
}
