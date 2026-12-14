import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowDown,
  Zap,
  MapPin,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const DEFAULT_VIPER_PORTRAIT =
  'https://media.valorant-api.com/agents/707eab51-4836-f488-046a-cda6bf494859/fullportrait.png';

const HERO_EASE = [0.16, 1, 0.3, 1];
const EXIT_EASE = [0.32, 0, 0.67, 0];

/**
 * Per-component GPU-accelerated entrance & route-exit variants.
 * Scroll-linked dispersal is layered onto outer wrappers via useScroll/useTransform
 * so entrance, mouse parallax, and scroll-exit never fight over the same transform.
 */
const bgStageVariants = {
  hidden: { opacity: 0, scale: 1.05 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.9, ease: HERO_EASE },
  },
  exit: { opacity: 0, transition: { duration: 0.25, ease: EXIT_EASE } },
};

const slideLeftVariants = {
  hidden: { opacity: 0, x: -26 },
  visible: (delay = 0.06) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.52, delay, ease: HERO_EASE },
  }),
  exit: { opacity: 0, x: -20, transition: { duration: 0.18, ease: EXIT_EASE } },
};

const nameMaskVariants = {
  hidden: { y: '115%', opacity: 0 },
  visible: (delay = 0.18) => ({
    y: '0%',
    opacity: 1,
    transition: { duration: 0.7, delay, ease: HERO_EASE },
  }),
  exit: { y: '-40%', opacity: 0, transition: { duration: 0.18, ease: EXIT_EASE } },
};

const bioVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.36, ease: HERO_EASE },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.18, ease: EXIT_EASE } },
};

const ctaItemVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.92 },
  visible: (delay = 0.44) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, delay, ease: HERO_EASE },
  }),
  exit: { opacity: 0, y: 14, scale: 0.95, transition: { duration: 0.16, ease: EXIT_EASE } },
};

const auraLayerVariants = {
  hidden: { opacity: 0, scale: 0.65 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.85, delay: 0.14, ease: HERO_EASE },
  },
  exit: { opacity: 0, scale: 0.75, transition: { duration: 0.2, ease: EXIT_EASE } },
};

const radarLayerVariants = {
  hidden: { opacity: 0, scale: 0.78, rotate: -28 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { duration: 0.9, delay: 0.22, ease: HERO_EASE },
  },
  exit: { opacity: 0, scale: 1.08, rotate: 16, transition: { duration: 0.2, ease: EXIT_EASE } },
};

const portraitLayerVariants = {
  hidden: { opacity: 0, y: 44, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, delay: 0.28, ease: HERO_EASE },
  },
  exit: { opacity: 0, y: 24, scale: 0.95, transition: { duration: 0.2, ease: EXIT_EASE } },
};

/**
 * Lightweight 2D Viper Portrait Stage with separated Toxic Aura,
 * Rotating Radar Rings, Mouse Parallax, and Scroll-Linked Exit Layers.
 */
function ViperPortraitStage({
  portraitUrl,
  fuel = 100,
  isToxinActive = false,
  isDark = true,
  animationState = 'visible',
  parallaxX,
  parallaxY,
  scrollMotion,
}) {
  const auraX = useTransform(parallaxX, (v) => v * -1.1);
  const auraY = useTransform(parallaxY, (v) => v * -1.1);
  const fuelRatio = Math.max(0.25, Math.min(1, fuel / 100));

  return (
    <div className="relative w-72 h-[330px] sm:w-[370px] sm:h-[420px] lg:w-[440px] lg:h-[500px] xl:w-[500px] xl:h-[550px] flex items-end justify-center select-none pointer-events-none">
      {/* Layer 1: Reactive Toxic Backlight Aura */}
      <motion.div
        style={{
          scale: scrollMotion.auraScale,
          opacity: scrollMotion.auraOpacity,
        }}
        className="absolute inset-0 pointer-events-none transform-gpu will-change-transform"
      >
        <motion.div
          variants={auraLayerVariants}
          initial="hidden"
          animate={animationState}
          className="w-full h-full transform-gpu"
        >
          <motion.div
            style={{ x: auraX, y: auraY }}
            className="w-full h-full flex items-center justify-center pointer-events-none"
          >
            <div
              className={`w-[78%] h-[78%] rounded-full blur-3xl transition-all duration-700 transform-gpu ${
                isToxinActive ? 'scale-110 opacity-95' : 'scale-100 opacity-70'
              }`}
              style={{
                background: isDark
                  ? `radial-gradient(circle, rgba(0,245,155,${0.38 * fuelRatio}) 0%, rgba(5,150,105,${0.22 * fuelRatio}) 48%, transparent 74%)`
                  : `radial-gradient(circle, rgba(16,185,129,${0.38 * fuelRatio}) 0%, rgba(4,120,87,${0.2 * fuelRatio}) 48%, transparent 74%)`,
              }}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Layer 2: Rotating Tactical Radar Rings */}
      <motion.div
        style={{
          x: scrollMotion.radarX,
          scale: scrollMotion.radarScale,
          rotate: scrollMotion.radarRotate,
          opacity: scrollMotion.radarOpacity,
        }}
        className="absolute inset-0 pointer-events-none transform-gpu will-change-transform"
      >
        <motion.div
          variants={radarLayerVariants}
          initial="hidden"
          animate={animationState}
          className="w-full h-full transform-gpu"
        >
          <motion.div
            style={{ x: auraX, y: auraY }}
            className="w-full h-full flex items-center justify-center pointer-events-none"
          >
            <svg
              viewBox="0 0 400 400"
              className="w-[88%] h-[88%] opacity-75"
              fill="none"
            >
              <g className="origin-center animate-[spin_46s_linear_infinite]">
                <circle
                  cx="200"
                  cy="200"
                  r="182"
                  stroke={isDark ? '#00f59b' : '#047857'}
                  strokeWidth={isToxinActive ? '1.6' : '1.1'}
                  strokeDasharray="10 10"
                  opacity={isToxinActive ? 0.65 : 0.35}
                />
              </g>
              <g className="origin-center animate-[spin_32s_linear_infinite_reverse]">
                <circle
                  cx="200"
                  cy="200"
                  r="146"
                  stroke={isDark ? '#34d399' : '#059669'}
                  strokeWidth="1"
                  strokeDasharray="28 14 4 14"
                  opacity={isToxinActive ? 0.55 : 0.3}
                />
              </g>
              <circle
                cx="200"
                cy="200"
                r="112"
                stroke={isDark ? '#00f59b' : '#047857'}
                strokeWidth="0.75"
                opacity={isToxinActive ? 0.4 : 0.2}
              />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Layer 3: Viper Full Portrait Cutout with Soft Bottom Mist Fade */}
      <motion.div
        style={{
          x: scrollMotion.portraitX,
          y: scrollMotion.portraitY,
          scale: scrollMotion.portraitScale,
          opacity: scrollMotion.portraitOpacity,
        }}
        className="relative z-10 w-full h-full transform-gpu will-change-transform"
      >
        <motion.div
          variants={portraitLayerVariants}
          initial="hidden"
          animate={animationState}
          className="w-full h-full transform-gpu"
        >
          <motion.div
            style={{ x: parallaxX, y: parallaxY }}
            className="w-full h-full flex items-end justify-center transform-gpu"
          >
            <img
              src={portraitUrl || DEFAULT_VIPER_PORTRAIT}
              alt="Viper VALORANT Tactical Portrait"
              className={`w-full h-full object-contain object-bottom transition-all duration-700 ${
                isToxinActive
                  ? 'drop-shadow-[0_14px_38px_rgba(0,245,155,0.45)] brightness-105'
                  : 'drop-shadow-[0_16px_32px_rgba(4,120,87,0.28)] dark:drop-shadow-[0_16px_36px_rgba(0,245,155,0.26)]'
              }`}
              style={{
                maskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)',
              }}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function ViperHeroDossier({
  profile = {},
  heroPortrait = DEFAULT_VIPER_PORTRAIT,
  fuel = 100,
  isToxinActive = false,
  onToggleToxin,
  isReady = true,
  isExiting = false,
  isDesktop = false,
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef(null);

  const [isLgViewport, setIsLgViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const syncViewport = () => setIsLgViewport(mediaQuery.matches);
    syncViewport();
    mediaQuery.addEventListener('change', syncViewport);
    return () => mediaQuery.removeEventListener('change', syncViewport);
  }, []);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 120, damping: 20 });
  const parallaxY = useSpring(rawY, { stiffness: 120, damping: 20 });

  // Scroll-linked scrub progress (0 at top -> 1 as hero leaves viewport)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const motionScale = prefersReducedMotion ? 0 : 1;

  // Background depth & fade
  const bgY = useTransform(scrollYProgress, [0, 0.9], [0, 90 * motionScale]);
  const bgScale = useTransform(scrollYProgress, [0, 0.9], [1, 1 + 0.06 * motionScale]);
  const bgOpacity = useTransform(scrollYProgress, [0.15, 0.9], [1, 0.25]);

  // Left column staggered scroll-out
  const locX = useTransform(scrollYProgress, [0.02, 0.3], [0, -36 * motionScale]);
  const locOpacity = useTransform(scrollYProgress, [0.02, 0.28], [1, 0]);

  const eyebrowX = useTransform(scrollYProgress, [0.04, 0.34], [0, -48 * motionScale]);
  const eyebrowOpacity = useTransform(scrollYProgress, [0.04, 0.32], [1, 0]);

  const firstNameX = useTransform(scrollYProgress, [0.07, 0.42], [0, -64 * motionScale]);
  const firstNameOpacity = useTransform(scrollYProgress, [0.07, 0.4], [1, 0]);

  const lastNameX = useTransform(scrollYProgress, [0.1, 0.46], [0, -82 * motionScale]);
  const lastNameOpacity = useTransform(scrollYProgress, [0.1, 0.44], [1, 0]);

  const bioX = useTransform(scrollYProgress, [0.06, 0.4], [0, -44 * motionScale]);
  const bioY = useTransform(scrollYProgress, [0.06, 0.4], [0, -14 * motionScale]);
  const bioOpacity = useTransform(scrollYProgress, [0.06, 0.38], [1, 0]);

  const exploreY = useTransform(scrollYProgress, [0.04, 0.36], [0, 26 * motionScale]);
  const exploreScale = useTransform(scrollYProgress, [0.04, 0.36], [1, 1 - 0.08 * motionScale]);
  const exploreOpacity = useTransform(scrollYProgress, [0.04, 0.34], [1, 0]);

  const toxinY = useTransform(scrollYProgress, [0.07, 0.4], [0, 32 * motionScale]);
  const toxinScale = useTransform(scrollYProgress, [0.07, 0.4], [1, 1 - 0.08 * motionScale]);
  const toxinOpacity = useTransform(scrollYProgress, [0.07, 0.38], [1, 0]);

  // Right column portrait stage separated layers
  const auraScale = useTransform(scrollYProgress, [0.08, 0.56], [1, 1 - 0.32 * motionScale]);
  const auraOpacity = useTransform(scrollYProgress, [0.08, 0.54], [1, 0]);

  const radarX = useTransform(
    scrollYProgress,
    [0.08, 0.56],
    [0, (isLgViewport ? 40 : 0) * motionScale]
  );
  const radarScale = useTransform(scrollYProgress, [0.08, 0.56], [1, 1 + 0.18 * motionScale]);
  const radarRotate = useTransform(scrollYProgress, [0.08, 0.56], [0, 28 * motionScale]);
  const radarOpacity = useTransform(scrollYProgress, [0.08, 0.52], [1, 0]);

  const portraitX = useTransform(
    scrollYProgress,
    [0.06, 0.54],
    [0, (isLgViewport ? 72 : 0) * motionScale]
  );
  const portraitY = useTransform(
    scrollYProgress,
    [0.06, 0.54],
    [0, (isLgViewport ? -22 : 38) * motionScale]
  );
  const portraitScale = useTransform(scrollYProgress, [0.06, 0.54], [1, 1 - 0.07 * motionScale]);
  const portraitOpacity = useTransform(scrollYProgress, [0.06, 0.5], [1, 0]);

  const scrollMotion = {
    auraScale,
    auraOpacity,
    radarX,
    radarScale,
    radarRotate,
    radarOpacity,
    portraitX,
    portraitY,
    portraitScale,
    portraitOpacity,
  };

  const handleMouseMove = (e) => {
    if (!isDesktop) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 20);
    rawY.set(ny * 14);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const fullName = (profile.name || 'JUAN STERLING').trim() || 'JUAN STERLING';
  const [firstName, ...restNameParts] = fullName.split(/\s+/);
  const lastName = restNameParts.join(' ');
  const animationState = isExiting ? 'exit' : isReady ? 'visible' : 'hidden';

  const handleScrollToContent = () => {
    const target =
      document.getElementById('sideprofile-content') ||
      document.querySelector('main > section:nth-of-type(1)');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollBy({ top: 720, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full min-h-[90vh] lg:min-h-screen flex items-center overflow-hidden transition-colors duration-500 select-none ${
        isToxinActive
          ? 'bg-[#c3e2cf] dark:bg-[#040e08]'
          : 'bg-[#d6ede0] dark:bg-[#030805]'
      }`}
    >
      {/* ===================================================================== */}
      {/* 1. SEAMLESS UNIFIED BACKGROUND (DIAGONAL TOXIC SMOKE WAVE)             */}
      {/* ===================================================================== */}
      <motion.div
        style={{ y: bgY, scale: bgScale, opacity: bgOpacity }}
        className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none transform-gpu will-change-transform"
      >
        <motion.div
          variants={bgStageVariants}
          initial="hidden"
          animate={animationState}
          className="w-full h-full transform-gpu"
        >

        {/* Continuous Ambient Glow Blooms */}
        <div className="absolute top-1/4 -left-20 w-[450px] sm:w-[550px] h-[450px] sm:h-[550px] bg-radial from-[#10b981]/25 dark:from-[#059669]/20 via-transparent to-transparent blur-3xl opacity-70 dark:opacity-60 pointer-events-none transform-gpu" />
        <div
          className={`absolute top-1/3 right-1/4 w-[600px] sm:w-[750px] h-[600px] sm:h-[750px] bg-radial from-[#059669]/20 via-[#10b981]/10 dark:from-[#00f59b]/25 dark:via-[#047857]/15 to-transparent blur-3xl pointer-events-none transform-gpu transition-opacity duration-700 ${
            isToxinActive ? 'opacity-100' : 'opacity-70'
          }`}
        />
        <div className="absolute bottom-0 right-10 w-[450px] sm:w-[600px] h-[350px] sm:h-[450px] bg-radial from-[#059669]/20 dark:from-[#00f59b]/20 via-transparent to-transparent blur-3xl pointer-events-none transform-gpu" />
        <div
          className={`absolute bottom-0 inset-x-0 h-36 bg-gradient-to-t ${
            isToxinActive
              ? 'from-[#cce6d6] via-[#cce6d6]/80'
              : 'from-[#dcefe3] via-[#dcefe3]/80'
          } dark:from-[#090d0b] dark:via-[#090d0b]/80 to-transparent z-10 pointer-events-none transition-colors duration-700`}
        />

        {/* Master Scalable Vector Canvas: Continuous Diagonal Smoke Flow */}
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover pointer-events-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="smokeCloudDense" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor={isDark ? '#00f59b' : '#10b981'} stopOpacity={isDark ? (isToxinActive ? 0.8 : 0.6) : (isToxinActive ? 0.42 : 0.28)} />
              <stop offset="45%" stopColor={isDark ? '#10b981' : '#059669'} stopOpacity={isDark ? (isToxinActive ? 0.5 : 0.35) : (isToxinActive ? 0.28 : 0.16)} />
              <stop offset="80%" stopColor="#047857" stopOpacity={isDark ? (isToxinActive ? 0.25 : 0.12) : 0.08} />
              <stop offset="100%" stopColor={isDark ? '#020805' : '#d6ede0'} stopOpacity="0" />
            </radialGradient>

            <radialGradient id="smokeCloudDeep" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isDark ? '#34d399' : '#059669'} stopOpacity={isDark ? (isToxinActive ? 0.75 : 0.5) : (isToxinActive ? 0.34 : 0.22)} />
              <stop offset="50%" stopColor={isDark ? '#059669' : '#10b981'} stopOpacity={isDark ? (isToxinActive ? 0.4 : 0.25) : 0.14} />
              <stop offset="85%" stopColor={isDark ? '#022c22' : '#047857'} stopOpacity={isDark ? 0.12 : 0.05} />
              <stop offset="100%" stopColor={isDark ? '#000000' : '#d6ede0'} stopOpacity="0" />
            </radialGradient>

            <linearGradient id="smokeWaveCurtain" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isDark ? '#00f59b' : '#10b981'} stopOpacity={isDark ? (isToxinActive ? 0.75 : 0.55) : (isToxinActive ? 0.36 : 0.24)} />
              <stop offset="40%" stopColor="#059669" stopOpacity={isDark ? (isToxinActive ? 0.55 : 0.35) : (isToxinActive ? 0.24 : 0.14)} />
              <stop offset="80%" stopColor={isDark ? '#022c22' : '#047857'} stopOpacity={isDark ? 0.2 : 0.06} />
              <stop offset="100%" stopColor={isDark ? '#020503' : '#d6ede0'} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Top-Left Framing Smoke Plume */}
          <path
            d="M 0,90 C 140,50 260,130 420,95 C 540,70 640,120 780,60 L 780,0 L 0,0 Z"
            fill="url(#smokeWaveCurtain)"
            opacity={isToxinActive ? 0.65 : 0.4}
          />
          <path
            d="M 0,90 C 140,50 260,130 420,95 C 540,70 640,120 780,60"
            stroke={isDark ? '#00f59b' : '#059669'}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={isDark ? 0.75 : 0.55}
          />

          {/* Diagonal Volumetric Clouds */}
          <ellipse cx="1180" cy="180" rx="220" ry="140" fill="url(#smokeCloudDense)" />
          <ellipse cx="960" cy="360" rx="260" ry="170" fill="url(#smokeCloudDeep)" />
          <ellipse cx="740" cy="540" rx="290" ry="190" fill="url(#smokeCloudDense)" />
          <ellipse cx="480" cy="720" rx="320" ry="210" fill="url(#smokeCloudDeep)" />
          <ellipse cx="240" cy="860" rx="360" ry="240" fill="url(#smokeCloudDense)" />

          {/* Deep Diagonal Smoke Curtain Fill */}
          <path
            d="M 1220,0 C 1060,180 900,280 760,450 C 620,620 480,750 220,900 L 1600,900 L 1600,0 Z"
            fill="url(#smokeWaveCurtain)"
            opacity={isToxinActive ? 0.75 : 0.55}
          />

          {/* Vivid Glowing Diagonal Smoke Ridge */}
          <path
            d="M 1220,0 C 1060,180 900,280 760,450 C 620,620 480,750 220,900"
            stroke={isDark ? '#00f59b' : '#047857'}
            strokeWidth={isToxinActive ? 5 : 3.5}
            strokeLinecap="round"
            opacity={isDark ? (isToxinActive ? 1 : 0.85) : (isToxinActive ? 0.65 : 0.45)}
          />

          {/* Secondary Parallel Dashed Vapor Trace */}
          <path
            d="M 1255,0 C 1095,180 935,280 795,450 C 655,620 515,750 255,900"
            stroke={isDark ? '#34d399' : '#059669'}
            strokeWidth="1.8"
            strokeDasharray="8 6"
            opacity={isDark ? 0.55 : 0.4}
          />

          {/* Swirling Smoke Tendrils */}
          <path
            d="M 880,310 Q 950,250 910,180 Q 860,120 920,50"
            stroke={isDark ? '#00f59b' : '#059669'}
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity={isDark ? 0.75 : 0.5}
          >
            <animate
              attributeName="d"
              values="M 880,310 Q 950,250 910,180 Q 860,120 920,50; M 880,310 Q 920,270 950,190 Q 900,110 940,50; M 880,310 Q 950,250 910,180 Q 860,120 920,50"
              dur="6.5s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M 640,580 Q 560,630 600,700 Q 640,760 580,820"
            stroke={isDark ? '#00f59b' : '#059669'}
            strokeWidth="3"
            strokeLinecap="round"
            opacity={isDark ? 0.7 : 0.45}
          >
            <animate
              attributeName="d"
              values="M 640,580 Q 560,630 600,700 Q 640,760 580,820; M 640,580 Q 590,610 570,680 Q 610,770 560,820; M 640,580 Q 560,630 600,700 Q 640,760 580,820"
              dur="7s"
              repeatCount="indefinite"
            />
          </path>

          {/* Floating Toxic Bubbles & Radianite Embers */}
          {[
            { cx: 1140, cy: 160, r: 4, dur: '3.6s', delay: '0s' },
            { cx: 1010, cy: 280, r: 5.5, dur: '4.2s', delay: '0.5s' },
            { cx: 880, cy: 390, r: 3.5, dur: '3.2s', delay: '1s' },
            { cx: 760, cy: 510, r: 6, dur: '4.8s', delay: '0.2s' },
            { cx: 620, cy: 630, r: 4.5, dur: '3.8s', delay: '1.2s' },
            { cx: 480, cy: 750, r: 5, dur: '4.5s', delay: '0.7s' },
            { cx: 340, cy: 850, r: 3.5, dur: '3.4s', delay: '1.5s' },
            { cx: 1250, cy: 500, r: 4.5, dur: '5.0s', delay: '0.3s' },
            { cx: 1380, cy: 640, r: 5, dur: '4.2s', delay: '0.8s' },
            { cx: 940, cy: 720, r: 6.5, dur: '4.6s', delay: '0.4s' },
            { cx: 1100, cy: 820, r: 4, dur: '3.9s', delay: '1.1s' },
          ].map((bubble, i) => (
            <g key={i}>
              <circle cx={bubble.cx} cy={bubble.cy} r={bubble.r} fill={isDark ? '#00f59b' : '#047857'} opacity={isDark ? 0.75 : 0.45}>
                <animate attributeName="opacity" values="0.2;0.85;0.2" dur={bubble.dur} begin={bubble.delay} repeatCount="indefinite" />
                <animate attributeName="cy" values={`${bubble.cy};${bubble.cy - 45};${bubble.cy}`} dur={bubble.dur} begin={bubble.delay} repeatCount="indefinite" />
                <animate attributeName="r" values={`${bubble.r * 0.75};${bubble.r * 1.25};${bubble.r * 0.75}`} dur={bubble.dur} begin={bubble.delay} repeatCount="indefinite" />
              </circle>
            </g>
          ))}
        </svg>
        </motion.div>
      </motion.div>

      {/* ===================================================================== */}
      {/* 2. FOREGROUND CONTENT: RESPONSIVE SPLIT ON PC, STACKED ON HP          */}
      {/* ===================================================================== */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-28 sm:pt-32 pb-14 lg:pb-16 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10">

        {/* Left Column: Personal Intel & Interactive Controls */}
        <div className="w-full lg:max-w-xl xl:max-w-2xl space-y-5 sm:space-y-7">

          {/* Top Location Bar */}
          <motion.div
            style={{ x: locX, opacity: locOpacity }}
            className="transform-gpu will-change-transform"
          >
            <motion.div
              custom={0.06}
              variants={slideLeftVariants}
              initial="hidden"
              animate={animationState}
              className="flex items-center gap-2 text-xs font-mono text-[#065f46] dark:text-zinc-400 font-medium transform-gpu"
            >
              <MapPin className="w-3.5 h-3.5 text-[#047857] dark:text-[#00f59b] shrink-0" />
              <span>JAKARTA, INDONESIA</span>
            </motion.div>
          </motion.div>

          {/* Headline Stage */}
          <div className="space-y-2 sm:space-y-3">
            <motion.div
              style={{ x: eyebrowX, opacity: eyebrowOpacity }}
              className="transform-gpu will-change-transform"
            >
              <motion.p
                custom={0.12}
                variants={slideLeftVariants}
                initial="hidden"
                animate={animationState}
                className="font-mono text-[11px] sm:text-sm font-bold tracking-widest uppercase text-[#047857] dark:text-[#34d399] dark:drop-shadow-[0_0_10px_rgba(52,211,153,0.5)] transform-gpu"
              >
                WELCOME TO MY SIDE PROFILE
              </motion.p>
            </motion.div>

            <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-[#052e1e] dark:text-white tracking-tight uppercase leading-[0.98] drop-shadow-[0_2px_16px_rgba(5,150,105,0.12)] dark:drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)] break-words">
              <motion.span
                style={{ x: firstNameX, opacity: firstNameOpacity }}
                className="block overflow-hidden pb-1 -mb-1 transform-gpu will-change-transform"
              >
                <motion.span
                  custom={0.18}
                  variants={nameMaskVariants}
                  initial="hidden"
                  animate={animationState}
                  className="block transform-gpu"
                >
                  {firstName}
                </motion.span>
              </motion.span>
              {lastName && (
                <>
                  {' '}
                  <motion.span
                    style={{ x: lastNameX, opacity: lastNameOpacity }}
                    className="block overflow-hidden pb-1 -mb-1 transform-gpu will-change-transform"
                  >
                    <motion.span
                      custom={0.28}
                      variants={nameMaskVariants}
                      initial="hidden"
                      animate={animationState}
                      className="block transform-gpu"
                    >
                      {lastName}
                    </motion.span>
                  </motion.span>
                </>
              )}
            </h1>
          </div>

          {/* Bio Mantra */}
          <motion.div
            style={{ x: bioX, y: bioY, opacity: bioOpacity }}
            className="transform-gpu will-change-transform"
          >
            <motion.p
              variants={bioVariants}
              initial="hidden"
              animate={animationState}
              className="text-xs sm:text-base lg:text-lg font-mono text-[#14533b] dark:text-zinc-300 leading-relaxed font-medium max-w-xl transform-gpu"
            >
              {profile.bio || 'Coding is part of the story, not the whole story'}{' '}
            </motion.p>
          </motion.div>

          {/* Action Row: Full-width stacked on HP, Side-by-side on PC */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-5 pt-2">
            {/* Main Glowing EXPLORE Action Button */}
            <motion.div
              style={{ y: exploreY, scale: exploreScale, opacity: exploreOpacity }}
              className="transform-gpu will-change-transform flex"
            >
              <motion.div
                custom={0.44}
                variants={ctaItemVariants}
                initial="hidden"
                animate={animationState}
                className="w-full sm:w-auto transform-gpu"
              >
                <button
                  type="button"
                  onClick={handleScrollToContent}
                  className="w-full sm:w-auto group inline-flex items-center justify-center gap-3 px-6 sm:px-9 py-3 sm:py-4 rounded-xl font-mono text-xs sm:text-sm font-black uppercase tracking-widest text-white dark:text-black bg-[#047857] hover:bg-[#065f46] dark:bg-[#00f59b] dark:hover:bg-[#34d399] transition-all duration-300 shadow-[0_8px_28px_rgba(4,120,87,0.35)] hover:shadow-[0_12px_36px_rgba(4,120,87,0.45)] dark:shadow-[0_0_35px_rgba(0,245,155,0.7)] dark:hover:shadow-[0_0_55px_rgba(0,245,155,0.95)] hover:scale-105 active:scale-95 cursor-pointer select-none"
                >
                  <span>EXPLORE</span>
                  <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-1" />
                </button>
              </motion.div>
            </motion.div>

            {/* Tactical Toxin Screen Deploy Trigger */}
            <motion.div
              style={{ y: toxinY, scale: toxinScale, opacity: toxinOpacity }}
              className="transform-gpu will-change-transform flex"
            >
              <motion.div
                custom={0.52}
                variants={ctaItemVariants}
                initial="hidden"
                animate={animationState}
                className="w-full sm:w-auto transform-gpu"
              >
                <button
                  type="button"
                  onClick={onToggleToxin}
                  disabled={!isToxinActive && fuel < 15}
                  className={`w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 px-5 py-3 sm:py-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer select-none border backdrop-blur-md ${isToxinActive
                    ? 'bg-red-600/95 hover:bg-red-700 text-white border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.5)] animate-pulse'
                    : fuel < 15
                      ? 'bg-zinc-300/80 dark:bg-zinc-800/80 text-zinc-500 border-zinc-400/60 dark:border-zinc-700 cursor-not-allowed'
                      : 'bg-white/65 hover:bg-white/90 text-[#064e3b] hover:text-[#022c22] border-[#059669]/45 hover:border-[#047857] shadow-[0_6px_20px_rgba(5,150,105,0.15)] dark:bg-black/50 dark:hover:bg-black/75 dark:text-zinc-200 dark:hover:text-white dark:border-[#059669]/50 dark:hover:border-[#00f59b] dark:shadow-[0_0_20px_rgba(0,245,155,0.2)]'
                    }`}
                >
                  <Zap className={`w-4 h-4 transition-transform group-hover:scale-110 shrink-0 ${isToxinActive ? 'text-white' : 'text-[#047857] dark:text-[#00f59b]'}`} />
                  <span>
                    {isToxinActive ? 'VENT TOXIN' : `TOXIN SCREEN (${Math.round(fuel)}%)`}
                  </span>
                </button>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Right Column: Viper Full Portrait with Separated Tactical Layers */}
        <div className="w-full lg:w-auto flex items-center justify-center select-none pointer-events-none py-2 lg:py-0">
          <ViperPortraitStage
            portraitUrl={heroPortrait}
            fuel={fuel}
            isToxinActive={isToxinActive}
            isDark={isDark}
            animationState={animationState}
            parallaxX={parallaxX}
            parallaxY={parallaxY}
            scrollMotion={scrollMotion}
          />
        </div>
      </div>
    </section>
  );
}
