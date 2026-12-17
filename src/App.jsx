import React, { useState, useEffect, useCallback, useRef, startTransition, Suspense, lazy } from 'react';
import { flushSync } from 'react-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WelcomeScreen from './components/WelcomeScreen';
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import BaemonBackground from './components/BaemonBackground';
// [SAVED FOR FUTURE USE] Wave, Geometric & Rain Backgrounds:
// import BaemonCrimsonWaveBackground from './components/BaemonCrimsonWaveBackground';
// import BaemonGeometricBackground from './components/BaemonGeometricBackground';
// import BaemonRainBackground from './components/BaemonRainBackground';
// import WorkBackground from './components/WorkBackground';
import ReactiveAmbientGlow from './components/ReactiveAmbientGlow';
import { SkillModalProvider } from './context/SkillModalContext';
import { SmoothScrollProvider } from './context/SmoothScrollContext';
import ToxicScreenTransition from './components/sideprofile/ToxicScreenTransition';
import SectionCurtainTransition from './components/SectionCurtainTransition';
import { setInViewCurtainHold } from './hooks/useInView';

const loadAbout = () => import('./sections/About');
const loadSevenMemberSlitTransition = () => import('./components/transitions/SevenMemberSlitTransition');
const loadExperience = () => import('./sections/Experience');
const loadBatterUpStageTransition = () => import('./components/transitions/BatterUpStageTransition');
const loadSkills = () => import('./sections/Skills');
const loadMonolithSplitTransition = () => import('./components/transitions/MonolithSplitTransition');
const loadEducation = () => import('./sections/Education');
const loadEncoreDiagonalShutterTransition = () => import('./components/transitions/EncoreDiagonalShutterTransition');
const loadContact = () => import('./sections/Contact');
const loadFooter = () => import('./components/Footer');

const About = lazy(loadAbout);
const SevenMemberSlitTransition = lazy(loadSevenMemberSlitTransition);
const Experience = lazy(loadExperience);
const BatterUpStageTransition = lazy(loadBatterUpStageTransition);
const Skills = lazy(loadSkills);
const MonolithSplitTransition = lazy(loadMonolithSplitTransition);
const Education = lazy(loadEducation);
const EncoreDiagonalShutterTransition = lazy(loadEncoreDiagonalShutterTransition);
const Contact = lazy(loadContact);
const Footer = lazy(loadFooter);
const SideProfilePage = lazy(() => import('./pages/SideProfilePage'));

function BelowFoldScrollSync() {
  useEffect(() => {
    let lastHeight = document.body.scrollHeight;
    let debounceTimer = null;

    const syncScrollTriggers = () => {
      if (window.__lenis) {
        window.__lenis.resize();
      }
      ScrollTrigger.refresh();
      lastHeight = document.body.scrollHeight;
    };

    const scheduleSync = (delay = 140) => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(syncScrollTriggers, delay);
    };

    const rafId = window.requestAnimationFrame(() => {
      scheduleSync(60);
    });

    if (document.fonts?.ready && document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => {
        scheduleSync(80);
      });
    }

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        const nextHeight = document.body.scrollHeight;
        if (Math.abs(nextHeight - lastHeight) < 4) return;
        scheduleSync(180);
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      if (debounceTimer) window.clearTimeout(debounceTimer);
      resizeObserver?.disconnect();
    };
  }, []);
  return null;
}

export default function App() {
  // Determine initial route based on URL path
  const getInitialRoute = () => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path === '/sideprofile' || path.startsWith('/sideprofile')) {
        return '/sideprofile';
      }
    }
    return '/';
  };

  const isInitialSideProfile = getInitialRoute() === '/sideprofile';

  const [currentRoute, setCurrentRoute] = useState(getInitialRoute);
  const [transitionActive, setTransitionActive] = useState(isInitialSideProfile);
  const [transitionInitialClosed, setTransitionInitialClosed] = useState(isInitialSideProfile);
  const [transitionTarget, setTransitionTarget] = useState('SIDE PROFILE');
  const [pendingRoute, setPendingRoute] = useState(null);
  const [portalEntranceTrigger, setPortalEntranceTrigger] = useState(null);
  const [sideProfileEntranceReady, setSideProfileEntranceReady] = useState(isInitialSideProfile);

  // If directly accessing /sideprofile, skip opening welcome screen
  const [showWelcome, setShowWelcome] = useState(() => !isInitialSideProfile);
  const [welcomeExiting, setWelcomeExiting] = useState(false);
  const [belowFoldReady, setBelowFoldReady] = useState(false);
  const [heavyWarmReady, setHeavyWarmReady] = useState(false);
  const completeWarmTimerRef = useRef(null);
  const belowFoldRafRef = useRef(null);

  // Mode animasi exit BABYMONSTER yang aktif: 'sheesh' (Diagonal Laser Claw Slash & Split Wipe)
  const exitMode = 'sheesh';

  const [activeSection, setActiveSection] = useState('');
  const [sectionCurtain, setSectionCurtain] = useState(null);
  const isSectionCurtainActiveRef = useRef(false);

  const handleSectionNavigate = useCallback((target) => {
    if (isSectionCurtainActiveRef.current || transitionActive || showWelcome) return;

    // Smart skip: if already aligned close to destination, gently scroll without curtain
    if (target.id === 'hero') {
      if (window.scrollY < 90) {
        if (window.__lenis) {
          window.__lenis.scrollTo(0, { duration: 0.6 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
    } else {
      const el = document.getElementById(target.id);
      if (el) {
        const targetTop = el.getBoundingClientRect().top + window.scrollY + (target.offset ?? 0);
        if (Math.abs(window.scrollY - targetTop) < 90) {
          if (window.__lenis) {
            window.__lenis.scrollTo(`#${target.id}`, { offset: target.offset, duration: 0.6 });
          } else {
            window.scrollTo({ top: targetTop, behavior: 'smooth' });
          }
          return;
        }
      }
    }

    isSectionCurtainActiveRef.current = true;
    setSectionCurtain({
      ...target,
      key: Date.now(),
    });
  }, [transitionActive, showWelcome]);

  const handleSectionCurtainMidpoint = useCallback((target) => {
    if (!target) return;

    // Hold scroll-triggered section entrances behind the closed curtain until it lifts
    setInViewCurtainHold(true);

    // Ensure all ScrollTrigger pin spacers and trigger bounds are up-to-date before jumping
    ScrollTrigger.refresh();

    if (target.id === 'hero') {
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;

      const heroST = ScrollTrigger.getById('hero');
      if (heroST && heroST.animation) {
        heroST.animation.progress(0);
      }
      setPortalEntranceTrigger({ phase: 'prime', timestamp: Date.now() });
      setActiveSection('');
    } else {
      if (window.__lenis) {
        window.__lenis.scrollTo(`#${target.id}`, {
          offset: target.offset ?? 0,
          immediate: true,
          force: true,
        });
      } else {
        const el = document.getElementById(target.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + (target.offset ?? 0);
          window.scrollTo({ top, left: 0, behavior: 'instant' });
        }
      }
      setActiveSection(target.id);
    }

    ScrollTrigger.update();
  }, []);

  const handleSectionCurtainOpenStart = useCallback((target) => {
    setInViewCurtainHold(false);
    if (target?.id === 'hero') {
      setPortalEntranceTrigger({ phase: 'play', timestamp: Date.now() });
    }
  }, []);

  const handleSectionCurtainComplete = useCallback(() => {
    setInViewCurtainHold(false);
    isSectionCurtainActiveRef.current = false;
    setSectionCurtain(null);
    requestAnimationFrame(() => {
      if (window.__lenis) {
        window.__lenis.resize();
      }
      ScrollTrigger.update();
    });
  }, []);

  const handleStartExit = useCallback(() => {
    setWelcomeExiting(true);
  }, []);

  const handleComplete = useCallback(() => {
    setShowWelcome(false);
    if (window.__lenis) {
      window.__lenis.resize();
      window.__lenis.start();
    }
    if (belowFoldRafRef.current) {
      window.cancelAnimationFrame(belowFoldRafRef.current);
    }
    // Mount below-the-fold sections right after WelcomeScreen unmounts (not while it animates)
    belowFoldRafRef.current = window.requestAnimationFrame(() => {
      startTransition(() => {
        setBelowFoldReady(true);
      });
    });
    if (completeWarmTimerRef.current) {
      window.clearTimeout(completeWarmTimerRef.current);
    }
    // Defer heavy ScrollTrigger refresh & Three.js badge warm-up until Hero entrance finishes (~850ms)
    completeWarmTimerRef.current = window.setTimeout(() => {
      ScrollTrigger.refresh();
      setHeavyWarmReady(true);
    }, 850);
  }, []);

  useEffect(() => {
    return () => {
      if (belowFoldRafRef.current) {
        window.cancelAnimationFrame(belowFoldRafRef.current);
      }
      if (completeWarmTimerRef.current) {
        window.clearTimeout(completeWarmTimerRef.current);
      }
    };
  }, []);

  // Helper: Reliable return to Main Portfolio
  // Resets scroll, primes Hero, resets ScrollTrigger scrub progress, and displays Welcome Screen
  const returnToMainPortfolio = useCallback(() => {
    setInViewCurtainHold(false);
    setTransitionActive(false);
    setPendingRoute(null);

    // 1. Instantly stop Lenis and reset scroll to absolute top
    if (window.__lenis) {
      window.__lenis.stop();
      window.__lenis.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // 2. Prime BaemonPortalO & Hero elements to hidden pre-entrance states
    setPortalEntranceTrigger({ phase: 'prime', timestamp: Date.now() });

    // 3. Switch route to '/' and activate WelcomeScreen
    flushSync(() => {
      setCurrentRoute('/');
      setWelcomeExiting(false);
      setShowWelcome(true);
    });

    // 4. Explicitly reset Hero ScrollTrigger scrub progress to 0
    const heroST = ScrollTrigger.getById('hero');
    if (heroST && heroST.animation) {
      heroST.animation.progress(0);
    }
    ScrollTrigger.getAll().forEach((st) => {
      const isHeroTrigger =
        st.trigger === document.getElementById('hero') ||
        st.vars?.trigger === '#hero' ||
        st.vars?.id === 'hero';
      if (isHeroTrigger && st.animation) {
        st.animation.progress(0);
      }
    });

    // 5. Re-confirm scroll position 0 on next animation frame to override any browser async restoration
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true, force: true });
      }
    });
  }, []);

  // Client-Side Routing:
  // - Ke Side Profile: Menggunakan Toxic Screen Transition
  // - Kembali ke Main Portfolio: Menggunakan Baemon Welcome Screen (per permintaan user)
  const navigateTo = useCallback((targetRoute) => {
    if (targetRoute === '/') {
      window.history.pushState({}, '', '/');
      returnToMainPortfolio();
      return;
    }

    // Masuk ke Side Profile: Gunakan Toxic Screen Transition
    setSideProfileEntranceReady(false);
    setTransitionTarget('SIDE PROFILE');
    setTransitionInitialClosed(false);
    setPendingRoute(targetRoute);
    setTransitionActive(true);
  }, [returnToMainPortfolio]);

  const handleTransitionMidpoint = useCallback(() => {
    if (pendingRoute) {
      window.history.pushState({}, '', pendingRoute);

      // Sinkronisasikan perubahan DOM seketika di balik tirai 100% tertutup
      flushSync(() => {
        setCurrentRoute(pendingRoute);
      });

      // Masuk ke Side Profile: siapkan scroll paling atas di balik tirai tertutup
      setSideProfileEntranceReady(false);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true, force: true });
        window.__lenis.resize();
      }
    } else {
      // Refresh langsung pada /sideprofile (pendingRoute null):
      // Siapkan scroll paling atas dan reset entrance di balik tirai tertutup
      setSideProfileEntranceReady(false);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true, force: true });
        window.__lenis.resize();
      }
    }
  }, [pendingRoute]);

  const handleOpenStart = useCallback(() => {
    // Dipanggil saat tirai toxic mulai terbuka:
    setSideProfileEntranceReady(true);
  }, []);

  const handleTransitionComplete = useCallback(() => {
    setSideProfileEntranceReady(true);
    setTransitionActive(false);
    setTransitionInitialClosed(false);
    setPendingRoute(null);
  }, []);

  // Listen to browser back/forward buttons (popstate)
  useEffect(() => {
    // Disable native browser automatic scroll restoration so back button doesn't jump down
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/sideprofile' || path.startsWith('/sideprofile')) {
        setSideProfileEntranceReady(true);
        setCurrentRoute('/sideprofile');
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } else {
        returnToMainPortfolio();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [returnToMainPortfolio]);

  // Active section scroll observer for main portfolio navbar
  useEffect(() => {
    if (currentRoute !== '/') return;

    const sections = ['about', 'experience', 'skills', 'education', 'contact'];
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const offset = 220; // Trigger threshold

          for (let i = sections.length - 1; i >= 0; i--) {
            const id = sections[i];
            const el = document.getElementById(id);
            if (el) {
              const top = el.offsetTop - offset;
              if (scrollY >= top) {
                setActiveSection(id);
                ticking = false;
                return;
              }
            }
          }

          // If above about, clear active section
          setActiveSection('');
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentRoute]);

  // Quietly prefetch below-the-fold JS chunks during idle time while WelcomeScreen plays,
  // without mounting their DOM or creating pinned ScrollTriggers until WelcomeScreen completes.
  useEffect(() => {
    if (currentRoute !== '/' || belowFoldReady) return;

    let cancelled = false;
    let idleId = null;
    const prefetchAll = () => {
      if (cancelled) return;
      Promise.all([
        loadAbout(),
        loadSevenMemberSlitTransition(),
        loadExperience(),
        loadBatterUpStageTransition(),
        loadSkills(),
        loadMonolithSplitTransition(),
        loadEducation(),
        loadEncoreDiagonalShutterTransition(),
        loadContact(),
        loadFooter(),
      ]);
    };

    const timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(prefetchAll, { timeout: 2200 });
      } else {
        prefetchAll();
      }
    }, 900);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [currentRoute, belowFoldReady]);

  const isSideProfile = currentRoute === '/sideprofile';
  const showBelowFoldSections = belowFoldReady;

  // Synchronize route class on document.documentElement for route-specific palette styling (Scrollbars, accents)
  useEffect(() => {
    if (isSideProfile) {
      document.documentElement.classList.add('route-sideprofile');
      document.documentElement.classList.remove('route-main');
    } else {
      document.documentElement.classList.add('route-main');
      document.documentElement.classList.remove('route-sideprofile');
    }
  }, [isSideProfile]);

  return (
    <SmoothScrollProvider isLocked={showWelcome || transitionActive || Boolean(sectionCurtain)}>
      <SkillModalProvider>
        {/* Double-Layer Stage Sweep Curtain for Navbar Section Navigation */}
        <SectionCurtainTransition
          transitionRequest={sectionCurtain}
          onMidpoint={handleSectionCurtainMidpoint}
          onOpenStart={handleSectionCurtainOpenStart}
          onComplete={handleSectionCurtainComplete}
        />

        {/* Toxic Screen Transition Curtain */}
          <ToxicScreenTransition
            isActive={transitionActive}
            targetName={transitionTarget}
            initialClosed={transitionInitialClosed}
            onMidpoint={handleTransitionMidpoint}
            onOpenStart={handleOpenStart}
            onComplete={handleTransitionComplete}
          />

          {/* MAIN BABYMONSTER PORTFOLIO: Kept mounted in the DOM to eliminate heavy re-mount lag */}
          <div
            style={{ display: isSideProfile ? 'none' : 'flex' }}
            className="min-h-screen bg-[#FAFAFA] dark:bg-[#0f1117] text-[#09090B] dark:text-white flex-col selection:bg-[#E11D2E]/30 selection:text-white overflow-x-clip w-full max-w-full"
          >
            {/* Opening Welcome Screen Animation */}
            {showWelcome && (
              <WelcomeScreen
                exitMode={exitMode}
                onStartExit={handleStartExit}
                onComplete={handleComplete}
              />
            )}

            {/* Sticky Header Navigation */}
            <Navbar activeSection={activeSection} onSectionNavigate={handleSectionNavigate} />

            {/* Atmospheric BABYMONSTER Ambient Background Canvas (paused while WelcomeScreen covers viewport) */}
            <BaemonBackground paused={showWelcome || isSideProfile} />

            {/* [SAVED FOR FUTURE USE] Alternative Background Components: */}
            {/* <BaemonGeometricBackground /> */}
            {/* <BaemonRainBackground /> */}
            {/* <WorkBackground /> */}

            {/* GSAP Scroll-Driven Reactive Ambient Lighting Atmosphere */}
            <ReactiveAmbientGlow />

            {/* Main Content Sections with Full-Screen Stage Transitions */}
            <main className="flex-1 w-full relative z-10">
              <Hero
                welcomeActive={showWelcome && !welcomeExiting}
                scrollReady={!showWelcome}
                portalEntranceTrigger={portalEntranceTrigger}
                onSectionNavigate={handleSectionNavigate}
              />
              {showBelowFoldSections && (
                <Suspense fallback={null}>
                  <About readyToWarm={heavyWarmReady} />
                  <SevenMemberSlitTransition />
                  <Experience />
                  <BatterUpStageTransition />
                  <Skills />
                  <MonolithSplitTransition />
                  <Education />
                  <EncoreDiagonalShutterTransition />
                  <Contact />
                  <BelowFoldScrollSync />
                </Suspense>
              )}
            </main>

            {/* Semantic Footer with Balanced Left-Right Layout */}
            {showBelowFoldSections && (
              <Suspense fallback={null}>
                <Footer onNavigateToSideProfile={() => navigateTo('/sideprofile')} />
              </Suspense>
            )}
          </div>



          {/* SIDE PROFILE PAGE: Mounted only when active */}
          {isSideProfile && (
            <Suspense fallback={null}>
              <SideProfilePage
                isReady={sideProfileEntranceReady}
                onBackToPortfolio={() => navigateTo('/')}
              />
            </Suspense>
          )}
        </SkillModalProvider>
    </SmoothScrollProvider>
  );
}
