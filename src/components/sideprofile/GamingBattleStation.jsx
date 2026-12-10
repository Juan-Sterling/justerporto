import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Crosshair,
  Trophy,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Sparkles,
  Gamepad2,
  Shield,
  Image as ImageIcon,
  UserPlus,
  Layers,
  Crown,
} from 'lucide-react';

const FALLBACK_GAME_IMAGE =
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80';

/**
 * Reusable Copy ID Pill for Valorant Riot ID and MLBB Game ID
 */
function CopyIdBadge({ label, value, accent = 'emerald' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(`Failed to copy ${label}`, err);
    }
  };

  const isAmber = accent === 'amber';

  return (
    <button
      onClick={handleCopy}
      type="button"
      aria-label={`Copy ${label}`}
      className={`group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-200 cursor-pointer shadow-xs hover:shadow-sm shrink-0 ${
        isAmber
          ? 'bg-amber-50/85 dark:bg-[#1a160c] border-amber-500/35 dark:border-amber-400/35 hover:border-amber-600 dark:hover:border-amber-300 text-amber-900 dark:text-amber-300'
          : 'bg-[#f0fdf4] dark:bg-[#121f18] border-[#059669]/35 dark:border-[#00f59b]/35 hover:border-[#047857] dark:hover:border-[#00f59b] text-[#064e3b] dark:text-[#00f59b]'
      }`}
    >
      <UserPlus
        className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-110 ${
          isAmber ? 'text-amber-600 dark:text-amber-400' : 'text-[#059669] dark:text-[#00f59b]'
        }`}
      />
      <div className="text-left leading-tight">
        <span className="block text-[9px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
          {label}
        </span>
        <span className="font-bold text-xs tracking-wide text-[#064e3b] dark:text-white whitespace-nowrap">
          {value}
        </span>
      </div>

      {copied ? (
        <Check
          className={`w-3.5 h-3.5 ml-0.5 shrink-0 ${
            isAmber ? 'text-amber-600 dark:text-amber-400' : 'text-[#059669] dark:text-[#00f59b]'
          }`}
        />
      ) : (
        <Copy
          className={`w-3.5 h-3.5 ml-0.5 shrink-0 text-zinc-400 transition-colors ${
            isAmber
              ? 'group-hover:text-amber-600 dark:group-hover:text-amber-400'
              : 'group-hover:text-[#059669] dark:group-hover:text-[#00f59b]'
          }`}
        />
      )}

      {copied && (
        <span
          className={`absolute -top-6 right-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow whitespace-nowrap ${
            isAmber
              ? 'bg-amber-500 text-black'
              : 'bg-[#059669] dark:bg-[#00f59b] text-white dark:text-black'
          }`}
        >
          COPIED!
        </span>
      )}
    </button>
  );
}

/**
 * Highlighted Peak Ranked Card with Official/Custom Rank Emblem Logo
 */
function PeakRankHighlight({
  rankName,
  rankIcon,
  fallbackIcon,
  subLabel,
  badgeText,
  glowColor = '#a855f7',
  theme = 'emerald',
}) {
  const isAmber = theme === 'amber';

  return (
    <div
      className={`relative rounded-xl p-3 sm:p-3.5 border overflow-hidden flex items-center gap-3 transition-all duration-300 ${
        isAmber
          ? 'bg-gradient-to-r from-amber-50/95 via-rose-50/70 to-amber-100/80 dark:from-[#211512] dark:via-[#18120c] dark:to-[#120e09] border-amber-500/40 dark:border-amber-400/35 shadow-[0_6px_22px_rgba(245,158,11,0.14)] dark:shadow-[0_0_24px_rgba(244,63,94,0.16)]'
          : 'bg-gradient-to-r from-[#effcf4] via-[#f5f3ff]/80 to-[#e6f5ec] dark:from-[#121e18] dark:via-[#171224] dark:to-[#0d1612] border-[#059669]/35 dark:border-purple-400/35 shadow-[0_6px_22px_rgba(168,85,247,0.12)] dark:shadow-[0_0_24px_rgba(168,85,247,0.16)]'
      }`}
    >
      <div
        className="absolute -left-4 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full blur-2xl opacity-35 pointer-events-none"
        style={{ backgroundColor: glowColor }}
      />

      <div
        className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-black/10 dark:bg-black/50 border border-black/10 dark:border-white/15 flex items-center justify-center p-1.5 shrink-0 shadow-inner"
        style={{
          boxShadow: `0 0 18px ${glowColor}35`,
        }}
      >
        <img
          src={rankIcon || fallbackIcon}
          alt={`${rankName} rank emblem`}
          className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
          loading="lazy"
          onError={(e) => {
            if (fallbackIcon && e.currentTarget.src !== window.location.origin + fallbackIcon) {
              e.currentTarget.src = fallbackIcon;
            }
          }}
        />
      </div>

      <div className="relative z-10 min-w-0 flex-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className="inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-widest"
            style={{ color: isAmber ? '#d97706' : '#9333ea' }}
          >
            <Crown className="w-3 h-3" />
            <span className="dark:text-white/90">PEAK RANKED</span>
          </span>
          {badgeText && (
            <span
              className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-xs border"
              style={{
                backgroundColor: `${glowColor}20`,
                borderColor: `${glowColor}45`,
                color: isAmber ? '#b45309' : '#7e22ce',
              }}
            >
              <span className="dark:text-white">{badgeText}</span>
            </span>
          )}
        </div>

        <h4 className="font-display font-black text-lg sm:text-xl text-zinc-900 dark:text-white tracking-wide leading-tight mt-0.5 truncate">
          {rankName}
        </h4>

        {subLabel && (
          <p className="text-[10px] font-mono text-zinc-600 dark:text-zinc-300 truncate mt-0.5">
            {subLabel}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Widescreen Media Viewport with Swipe Gestures, Optional Thumbnails & Lightbox Trigger
 */
function ScreenshotCarousel({
  images = [],
  title = '',
  accentColor = '#00f59b',
  showThumbnails = true,
  onOpenLightbox,
}) {
  const [[page, direction], setPage] = useState([0, 0]);

  const paginate = (newDirection) => {
    setPage(([curr]) => {
      let next = curr + newDirection;
      if (next < 0) next = images.length - 1;
      if (next >= images.length) next = 0;
      return [next, newDirection];
    });
  };

  const imageIndex = Math.abs(page % (images.length || 1));
  const currentImage = images[imageIndex] || images[0];

  const variants = {
    enter: (dir) => ({
      x: dir > 0 ? 70 : -70,
      opacity: 0,
      scale: 0.985,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 320, damping: 32 },
        opacity: { duration: 0.22 },
        scale: { duration: 0.22 },
      },
    },
    exit: (dir) => ({
      x: dir < 0 ? 70 : -70,
      opacity: 0,
      scale: 0.985,
      transition: {
        x: { type: 'spring', stiffness: 320, damping: 32 },
        opacity: { duration: 0.18 },
      },
    }),
  };

  if (!images || images.length === 0) return null;

  return (
    <div className="space-y-2 select-none">
      {/* Main 16:9 Viewport */}
      <div className="relative group w-full rounded-lg overflow-hidden border border-black/10 dark:border-white/10 bg-black/10 dark:bg-black/50 aspect-video">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none blur-xl transition-colors duration-500"
          style={{ backgroundColor: accentColor }}
        />

        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={`${title}-${imageIndex}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_e, { offset }) => {
              const swipeThreshold = 50;
              if (offset.x < -swipeThreshold) paginate(1);
              else if (offset.x > swipeThreshold) paginate(-1);
            }}
            onClick={() => onOpenLightbox && onOpenLightbox(imageIndex)}
            className="relative w-full h-full cursor-zoom-in overflow-hidden"
          >
            <img
              src={currentImage}
              alt={`${title} screenshot ${imageIndex + 1}`}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_GAME_IMAGE;
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

            <div className="absolute top-2.5 right-2.5 p-1.5 sm:px-2 sm:py-1 rounded-xs bg-black/65 backdrop-blur-md text-white/90 border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1 text-[10px] font-mono pointer-events-none">
              <Maximize2 className="w-3 h-3" />
              <span className="hidden sm:inline">Enlarge</span>
            </div>

            <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-xs bg-black/65 backdrop-blur-md text-white/90 border border-white/15 text-[9px] font-mono tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3" style={{ color: accentColor }} />
              <span>
                CAPTURE {imageIndex + 1}/{images.length}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                paginate(-1);
              }}
              type="button"
              aria-label="Previous screenshot"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/55 hover:bg-black/85 backdrop-blur-md text-white border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 z-10 cursor-pointer shadow-lg opacity-85 hover:opacity-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                paginate(1);
              }}
              type="button"
              aria-label="Next screenshot"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/55 hover:bg-black/85 backdrop-blur-md text-white border border-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 z-10 cursor-pointer shadow-lg opacity-85 hover:opacity-100"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!showThumbnails && (
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPage([idx, idx > imageIndex ? 1 : -1]);
                    }}
                    aria-label={`Jump to capture ${idx + 1}`}
                    className={`transition-all duration-300 rounded-full cursor-pointer ${
                      idx === imageIndex ? 'w-4 h-1.5' : 'w-1.5 h-1.5 opacity-50 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: idx === imageIndex ? accentColor : '#ffffff',
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Optional Compact Filmstrip Thumbnails */}
      {showThumbnails && images.length > 1 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((imgUrl, idx) => {
            const isActive = idx === imageIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setPage([idx, idx > imageIndex ? 1 : -1])}
                aria-label={`Select capture ${idx + 1}`}
                className={`relative aspect-video rounded-md overflow-hidden border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'ring-2 scale-[1.01] opacity-100'
                    : 'border-black/10 dark:border-white/10 opacity-60 hover:opacity-95'
                }`}
                style={{
                  borderColor: isActive ? accentColor : undefined,
                  boxShadow: isActive ? `0 0 12px ${accentColor}35` : undefined,
                }}
              >
                <img
                  src={imgUrl}
                  alt={`${title} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_GAME_IMAGE;
                  }}
                />
                <div
                  className={`absolute inset-0 transition-opacity ${
                    isActive ? 'bg-transparent' : 'bg-black/30'
                  }`}
                />
                <span className="absolute bottom-1 left-1.5 text-[9px] font-mono font-bold text-white/90 drop-shadow">
                  0{idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Fullscreen Lightbox Modal for Gameplay Screenshots
 */
function LightboxModal({
  images = [],
  initialIndex = 0,
  title = '',
  accentColor = '#00f59b',
  onClose,
}) {
  const [currIdx, setCurrIdx] = useState(initialIndex);

  const prev = useCallback(() => {
    setCurrIdx((prevIdx) => (prevIdx <= 0 ? images.length - 1 : prevIdx - 1));
  }, [images.length]);

  const next = useCallback(() => {
    setCurrIdx((prevIdx) => (prevIdx >= images.length - 1 ? 0 : prevIdx + 1));
  }, [images.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, prev, next]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/90 backdrop-blur-xl"
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center justify-center"
        >
          <div className="w-full flex items-center justify-between pb-3 text-white">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span className="font-display font-black tracking-wider uppercase text-sm sm:text-base">
                {title} — HIGHLIGHTS
              </span>
              <span className="text-xs font-mono text-zinc-400">
                ({currIdx + 1} of {images.length})
              </span>
            </div>

            <button
              onClick={onClose}
              type="button"
              aria-label="Close lightbox"
              className="p-2 rounded-xs bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative w-full rounded-lg overflow-hidden border border-white/20 bg-black flex items-center justify-center max-h-[75vh]">
            <img
              src={images[currIdx]}
              alt={`${title} detail`}
              className="w-full h-auto max-h-[75vh] object-contain"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_GAME_IMAGE;
              }}
            />

            {images.length > 1 && (
              <>
                <button
                  onClick={prev}
                  type="button"
                  aria-label="Previous"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/25 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={next}
                  type="button"
                  aria-label="Next"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/25 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Compact Agent Select Strip & Full Portrait Stage inside the Left 7-Col Bento Card
 */
function ValorantAgentPanel({ agents = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const roster = agents.slice(0, 3);
  const activeAgent = roster[selectedIndex] || roster[0];

  if (!activeAgent) return null;

  const accent = activeAgent.accentColor || activeAgent.color || '#00f59b';

  return (
    <div className="flex flex-col h-full justify-between gap-2.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#065f46] dark:text-[#00f59b] flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" />
          AGENT POOL
        </span>
        <span className="text-[9px] font-mono text-zinc-500 dark:text-zinc-400">
          3 SIGNATURE
        </span>
      </div>

      {/* 3 Compact Agent Strip Buttons */}
      <div className="grid grid-cols-3 gap-1.5">
        {roster.map((agent, idx) => {
          const isSelected = idx === selectedIndex;
          const agentAccent = agent.accentColor || agent.color || '#00f59b';
          return (
            <button
              key={agent.name}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`group relative rounded-lg p-1.5 border text-center transition-all duration-200 cursor-pointer flex flex-col items-center gap-1 overflow-hidden ${
                isSelected
                  ? 'bg-[#d4ebdd] dark:bg-[#14221a] shadow-sm scale-[1.02]'
                  : 'bg-[#e6f4ec]/80 dark:bg-[#101914] border-[#059669]/20 dark:border-white/10 hover:border-[#059669]/50 dark:hover:border-white/25 opacity-80 hover:opacity-100'
              }`}
              style={{
                borderColor: isSelected ? agentAccent : undefined,
                boxShadow: isSelected ? `0 0 14px ${agentAccent}28` : undefined,
              }}
            >
              <div className="w-8 h-8 rounded-md overflow-hidden bg-black/15 dark:bg-black/40 border border-black/10 dark:border-white/10">
                <img
                  src={agent.image || agent.iconUrl}
                  alt={agent.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_GAME_IMAGE;
                  }}
                />
              </div>
              <span className="block font-display font-black text-[11px] text-[#064e3b] dark:text-white tracking-wide leading-none truncate w-full">
                {agent.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Agent Full-Portrait Showcase */}
      <div className="relative flex-1 min-h-[210px] rounded-lg border border-[#059669]/25 dark:border-white/10 bg-gradient-to-b from-[#d8eee1]/90 via-[#cce6d7]/80 to-[#bfe0cd]/90 dark:from-[#101c15] dark:via-[#0b130e] dark:to-[#080d0a] overflow-hidden flex flex-col justify-end p-3">
        <div
          className="absolute inset-0 opacity-20 dark:opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(16,185,129,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.18) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />

        <div
          className="absolute inset-0 opacity-30 dark:opacity-35 transition-colors duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 55% 40%, ${accent} 0%, transparent 65%)`,
          }}
        />

        <div className="absolute top-2.5 left-3 right-3 pointer-events-none select-none overflow-hidden">
          <span
            className="font-display font-black text-3xl tracking-widest uppercase opacity-15 block leading-none"
            style={{ color: accent }}
          >
            {activeAgent.name}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeAgent.name}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-end justify-end pr-0.5 pointer-events-none"
          >
            <img
              src={activeAgent.fullPortrait || activeAgent.image}
              alt={`${activeAgent.name} portrait`}
              className="h-[92%] w-auto object-contain object-bottom drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)]"
              onError={(e) => {
                if (activeAgent.image && e.currentTarget.src !== activeAgent.image) {
                  e.currentTarget.src = activeAgent.image;
                }
              }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Compact Agent Info Pill */}
        <div className="relative z-10 max-w-[78%] rounded-md p-2.5 bg-white/85 dark:bg-black/70 backdrop-blur-md border border-black/10 dark:border-white/10 space-y-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-xs"
              style={{
                backgroundColor: `${accent}24`,
                color: accent,
              }}
            >
              {activeAgent.role}
            </span>
            {selectedIndex === 0 && (
              <span className="text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-xs bg-[#059669]/15 dark:bg-[#00f59b]/15 text-[#065f46] dark:text-[#00f59b]">
                MAIN
              </span>
            )}
          </div>
          <h4 className="font-display font-black text-base text-[#064e3b] dark:text-white tracking-wide leading-none">
            {activeAgent.name}
          </h4>
          <p className="text-[10px] font-mono text-zinc-600 dark:text-zinc-300 leading-snug">
            {selectedIndex === 0
              ? 'Lineups & controller smoke walls.'
              : selectedIndex === 1
                ? 'Recon darts & shock clears.'
                : 'Site anchor & clutch revives.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Bottom Launcher Dock: Compact 5-Title Game Library Shelf
 */
function GameLibraryDock({ games = [], isToxinActive = false }) {
  const scrollContainerRef = useRef(null);

  const scroll = (direction) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -240 : 240,
      behavior: 'smooth',
    });
  };

  if (!games || games.length === 0) return null;

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between border-b border-[#10b981]/25 dark:border-[#00f59b]/20 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#10b981]/15 dark:bg-[#00f59b]/15 border border-[#10b981]/30 dark:border-[#00f59b]/30 text-[#059669] dark:text-[#00f59b] flex items-center justify-center">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-display font-black text-base sm:text-lg text-[#064e3b] dark:text-white tracking-wider uppercase">
              GAME LIBRARY DOCK
            </h3>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs bg-[#10b981]/15 dark:bg-[#00f59b]/15 text-[#065f46] dark:text-[#00f59b]">
              {games.length} TITLES
            </span>
          </div>
        </div>

        <div className="flex lg:hidden items-center gap-1.5">
          <button
            onClick={() => scroll('left')}
            type="button"
            aria-label="Scroll library left"
            className="p-1.5 rounded-md bg-white/80 dark:bg-[#131c17] border border-black/10 dark:border-white/10 hover:border-[#10b981] dark:hover:border-[#00f59b] text-zinc-700 dark:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            type="button"
            aria-label="Scroll library right"
            className="p-1.5 rounded-md bg-white/80 dark:bg-[#131c17] border border-black/10 dark:border-white/10 hover:border-[#10b981] dark:hover:border-[#00f59b] text-zinc-700 dark:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex lg:grid lg:grid-cols-5 gap-3 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 snap-x snap-mandatory scrollbar-none"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {games.map((game, index) => {
          const gameTitle = game.name || game.title || 'Game';
          const gameImg = game.image || game.coverUrl;
          const accentColor = game.accentColor || '#00f59b';

          return (
            <motion.div
              key={game.id || index}
              whileHover={{ y: -4, scale: 1.015 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className={`group relative flex-none w-[170px] sm:w-[195px] lg:w-auto rounded-lg overflow-hidden flex flex-col justify-between bg-gradient-to-b from-[#131f18] via-[#0c140f] to-[#080d0a] snap-start transition-all duration-300 select-none ${
                isToxinActive
                  ? 'border border-[#047857] dark:border-[#00f59b] shadow-[0_0_20px_rgba(4,120,87,0.28)] dark:shadow-[0_0_24px_rgba(0,245,155,0.28)]'
                  : 'border border-[#10b981]/25 dark:border-white/10 hover:border-[#10b981] dark:hover:border-[#00f59b] shadow-sm dark:shadow-[0_6px_22px_rgba(0,0,0,0.45)]'
              }`}
            >
              <div
                className="absolute inset-0 opacity-20 group-hover:opacity-55 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${accentColor} 0%, transparent 72%)`,
                }}
              />

              <div
                className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity duration-300 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
                  backgroundSize: '14px 14px',
                }}
              />

              <div className="relative z-10 px-3 pt-2.5 flex items-center justify-between">
                <span className="text-[9px] font-mono tracking-widest text-[#00f59b] bg-[#00f59b]/10 border border-[#00f59b]/25 px-1.5 py-0.5 rounded-xs font-bold">
                  0{index + 1}
                </span>
                <Gamepad2 className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
              </div>

              <div className="relative z-10 flex items-center justify-center px-4 py-5 h-[106px]">
                <img
                  src={gameImg}
                  alt={gameTitle}
                  className="max-w-[82%] max-h-[72px] object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.8)] transition-transform duration-500 ease-out group-hover:scale-110"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_GAME_IMAGE;
                  }}
                />
              </div>

              <div className="relative z-10 px-3 py-2.5 bg-black/55 backdrop-blur-md border-t border-white/10">
                <span className="block font-display font-black text-xs sm:text-sm text-white tracking-wide truncate group-hover:text-[#00f59b] transition-colors">
                  {gameTitle}
                </span>
                {game.genre && (
                  <span className="block text-[9px] font-mono text-zinc-400 uppercase tracking-wider truncate mt-0.5">
                    {game.genre}
                  </span>
                )}
              </div>

              <div
                className="h-0.5 w-full opacity-70 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: accentColor }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Main GamingBattleStation Component (Ide A: Asymmetric Bento Arena 7 : 5 Side-by-Side)
 * - Both VALORANT and MOBILE LEGENDS are immediately visible side-by-side with balanced height
 * - Left 7 Cols: VALORANT (Peak Ranked Diamond 1 Logo + Screenshots + Interactive 3-Agent Stage)
 * - Right 5 Cols: MOBILE LEGENDS (Peak Ranked Mythical Immortal Logo + Screenshots + Primary Role)
 * - Bottom Row: Compact 5-Title Game Library Dock
 */
export default function GamingBattleStation({ gamingData, isToxinActive = false }) {
  const [lightbox, setLightbox] = useState(null);

  const { valorant = {}, mlbb = {}, otherGames = [] } = gamingData || {};
  const activeMlbb = Array.isArray(mlbb) ? mlbb[0] : mlbb;

  const fullRiotId = `${valorant.riotId || 'Jestergen'}#${valorant.tagline || '0001'}`;
  const fullMlbbId = activeMlbb?.id || '24891023 (2048)';

  const openLightbox = (title, images, index, accentColor) => {
    setLightbox({ title, images, index, accentColor });
  };

  const closeLightbox = () => {
    setLightbox(null);
  };

  return (
    <div className="relative w-full space-y-6">
      {lightbox && (
        <LightboxModal
          images={lightbox.images}
          initialIndex={lightbox.index}
          title={lightbox.title}
          accentColor={lightbox.accentColor}
          onClose={closeLightbox}
        />
      )}

      {/* ROW 1: ASYMMETRIC BENTO ARENA (7 : 5 Side-by-Side, Balanced Height) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT 7 COLUMNS: VALORANT PRIMARY STAGE */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`lg:col-span-7 relative rounded-xl p-4 sm:p-5 backdrop-blur-md transition-all duration-500 overflow-hidden flex flex-col justify-between transform-gpu ${
            isToxinActive
              ? 'bg-[#d8eedf]/95 dark:bg-[#0b120e]/95 ring-2 ring-[#047857] dark:ring-[#00f59b] border border-[#047857] dark:border-[#00f59b] shadow-[0_0_40px_rgba(4,120,87,0.28)] dark:shadow-[0_0_40px_rgba(0,245,155,0.32)]'
              : 'bg-[#e7f4eb]/95 dark:bg-[#0c120e]/95 border border-[#059669]/30 dark:border-[#00f59b]/35 shadow-[0_6px_28px_rgba(5,150,105,0.1)] dark:shadow-[0_0_28px_rgba(0,245,155,0.08)]'
          }`}
        >
          <div className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-[#047857] dark:border-[#00f59b] opacity-90 pointer-events-none rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-[#047857] dark:border-[#00f59b] opacity-90 pointer-events-none rounded-bl-xl" />
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#10b981] via-[#00f59b] to-[#a855f7]" />

          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[#10b981]/20 dark:border-[#00f59b]/20">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-xs bg-[#10b981]/15 dark:bg-[#00f59b]/20 text-[#065f46] dark:text-[#00f59b]">
                <Crosshair className="w-3 h-3" />
                TACTICAL FPS
              </span>
              <h3 className="font-display font-black text-2xl sm:text-3xl text-[#064e3b] dark:text-white tracking-wide mt-1 leading-none">
                VALORANT
              </h3>
            </div>

            <CopyIdBadge label="RIOT ID" value={fullRiotId} accent="emerald" />
          </div>

          {/* Internal 7 : 5 Split inside Valorant Bento */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 items-stretch">
            {/* Internal Left: Peak Rank Logo + Widescreen Screenshots */}
            <div className="md:col-span-7 flex flex-col justify-between gap-3">
              <PeakRankHighlight
                rankName={valorant.highestRank || 'Diamond 1'}
                rankIcon={valorant.rankIcon}
                fallbackIcon="/images/ranks/valorant-diamond-1.svg"
                subLabel="Competitive Episode Peak"
                badgeText="TIER PEAK"
                glowColor="#a855f7"
                theme="emerald"
              />

              <ScreenshotCarousel
                key="valorant-carousel"
                images={valorant.images || []}
                title="VALORANT"
                accentColor="#00f59b"
                showThumbnails
                onOpenLightbox={(idx) =>
                  openLightbox('VALORANT', valorant.images || [], idx, '#00f59b')
                }
              />
            </div>

            {/* Internal Right: Interactive 3-Agent Select Stage */}
            <div className="md:col-span-5">
              <ValorantAgentPanel agents={valorant.signatureAgents || []} />
            </div>
          </div>
        </motion.div>

        {/* RIGHT 5 COLUMNS: MOBILE LEGENDS COMPACT VERTICAL BENTO */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className={`lg:col-span-5 relative rounded-xl p-4 sm:p-5 backdrop-blur-md transition-all duration-500 overflow-hidden flex flex-col justify-between transform-gpu ${
            isToxinActive
              ? 'bg-[#d8eedf]/95 dark:bg-[#0b120e]/95 ring-2 ring-[#047857] dark:ring-[#00f59b] border border-[#047857] dark:border-[#00f59b] shadow-[0_0_40px_rgba(4,120,87,0.28)] dark:shadow-[0_0_40px_rgba(0,245,155,0.32)]'
              : 'bg-white/95 dark:bg-[#0e0d0a]/95 border border-amber-500/30 dark:border-amber-400/35 shadow-[0_6px_28px_rgba(245,158,11,0.1)] dark:shadow-[0_0_28px_rgba(245,158,11,0.08)]'
          }`}
        >
          <div className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-amber-500 dark:border-amber-400 opacity-90 pointer-events-none rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-amber-500 dark:border-amber-400 opacity-90 pointer-events-none rounded-bl-xl" />
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-400" />

          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 mb-4 border-b border-amber-500/20 dark:border-amber-400/20">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-xs bg-amber-500/15 text-amber-800 dark:text-amber-300">
                <Trophy className="w-3 h-3" />
                5V5 MOBA
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl text-zinc-900 dark:text-white tracking-wide mt-1 leading-none truncate">
                MOBILE LEGENDS
              </h3>
            </div>

            <CopyIdBadge label="GAME ID" value={fullMlbbId} accent="amber" />
          </div>

          {/* Vertical Balanced Stack: Peak Rank Logo -> Media -> Primary Role */}
          <div className="flex flex-col justify-between gap-3 flex-1">
            <PeakRankHighlight
              rankName={activeMlbb?.highestRank || 'Mythical Immortal (100 Stars)'}
              rankIcon={activeMlbb?.rankIcon}
              fallbackIcon="/images/ranks/mlbb-mythical-immortal.svg"
              subLabel="5v5 Competitive Ladder Peak"
              badgeText="100 STARS"
              glowColor="#f43f5e"
              theme="amber"
            />

            <ScreenshotCarousel
              key="mlbb-carousel"
              images={activeMlbb?.images || []}
              title="MOBILE LEGENDS"
              accentColor="#f59e0b"
              showThumbnails={false}
              onOpenLightbox={(idx) =>
                openLightbox('MOBILE LEGENDS', activeMlbb?.images || [], idx, '#f59e0b')
              }
            />

            {/* Primary Role Footer Card */}
            <div className="mt-auto rounded-lg p-3 bg-amber-50/80 dark:bg-[#17130a] border border-amber-500/30 dark:border-amber-400/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[9px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
                    PRIMARY ROLE
                  </span>
                  <span className="block font-display font-black text-sm sm:text-base text-zinc-900 dark:text-white truncate">
                    {activeMlbb?.primaryRole || 'Roam (Tank/Support)'}
                  </span>
                </div>
              </div>

              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-xs bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0">
                SIGNATURE
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ROW 2: COMPACT 5-TITLE GAME LIBRARY DOCK */}
      <GameLibraryDock games={otherGames} isToxinActive={isToxinActive} />
    </div>
  );
}
