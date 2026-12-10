import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';

const FALLBACK_SPORT_IMAGE =
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80';

/**
 * Extracts a concise 1-line telemetry tag from item.stats or item.date
 */
function getSportTag(item) {
  if (item?.stats) {
    const firstStat = Object.values(item.stats)[0];
    if (firstStat) return firstStat;
  }
  return item?.date || '';
}

/**
 * SportsFeed — Ide 2: Kinetic Accordion Slices
 * - Desktop (lg+): 5 side-by-side vertical photo slices in one open stage;
 *   hovering/focusing any slice expands it smoothly while keeping all 5 sports visible.
 * - Mobile / Tablet (<lg): Smooth snap-scroll lookbook cards with tap-to-lightbox.
 * - Visual-first (photo + sport badge + concise tag), zero redundant outer card wrapper.
 */
export default function SportsFeed({ sports = [], isToxinActive = false }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const mobileRailRef = useRef(null);

  const openLightbox = (idx) => {
    setLightboxIndex(idx);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const prevLightbox = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : prev <= 0 ? sports.length - 1 : prev - 1
    );
  }, [sports.length]);

  const nextLightbox = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : prev >= sports.length - 1 ? 0 : prev + 1
    );
  }, [sports.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIndex, prevLightbox, nextLightbox]);

  if (!sports || sports.length === 0) return null;

  const currentSport = lightboxIndex !== null ? sports[lightboxIndex] : null;

  return (
    <div className="relative w-full">
      {/* DESKTOP (lg+): KINETIC ACCORDION SLICES */}
      <div className="hidden lg:flex items-stretch gap-3 h-[440px] xl:h-[470px] w-full select-none">
        {sports.map((item, idx) => {
          const isExpanded = activeIndex === idx;
          const sportName = item.category || item.name || item.title || 'Sport';
          const tag = getSportTag(item);

          return (
            <div
              key={item.id || idx}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${sportName}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => openLightbox(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openLightbox(idx);
                }
              }}
              style={{
                flexGrow: isExpanded ? 3.5 : 1,
                flexBasis: '0%',
              }}
              className={`group relative rounded-xl overflow-hidden cursor-pointer bg-zinc-950 transition-[flex-grow,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isToxinActive
                  ? isExpanded
                    ? 'border-2 border-[#047857] dark:border-[#00f59b] shadow-[0_0_32px_rgba(4,120,87,0.35)] dark:shadow-[0_0_35px_rgba(0,245,155,0.38)]'
                    : 'border border-[#047857]/60 dark:border-[#00f59b]/50'
                  : isExpanded
                    ? 'border-2 border-[#059669] dark:border-[#00f59b] shadow-[0_14px_34px_rgba(5,150,105,0.22)] dark:shadow-[0_0_30px_rgba(0,245,155,0.24)]'
                    : 'border border-[#059669]/25 dark:border-[#00f59b]/25 hover:border-[#059669]/60 dark:hover:border-[#00f59b]/60'
              }`}
            >
              {/* Photo */}
              <img
                src={item.imageUrl}
                alt={sportName}
                loading="lazy"
                className={`w-full h-full object-cover transition-all duration-700 ease-out ${
                  isExpanded
                    ? 'scale-105 brightness-100 saturate-105'
                    : 'scale-100 brightness-75 saturate-75'
                }`}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_SPORT_IMAGE;
                }}
              />

              {/* Contrast Scrim */}
              <div
                className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
                  isExpanded
                    ? 'bg-gradient-to-t from-black/85 via-black/15 to-black/25 opacity-95'
                    : 'bg-gradient-to-t from-black/90 via-black/35 to-black/35 opacity-90'
                }`}
              />

              {/* Top-Right Tactical Corner Bracket when expanded */}
              <div
                className={`absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-[#00f59b] rounded-tr-xl pointer-events-none transition-opacity duration-300 ${
                  isExpanded ? 'opacity-90' : 'opacity-0'
                }`}
              />

              {/* Top Bar: Index Pill + Enlarge Prompt */}
              <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
                <span
                  className={`text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded-xs border backdrop-blur-md transition-colors duration-300 ${
                    isExpanded
                      ? 'bg-[#00f59b] text-black border-[#00f59b]'
                      : 'bg-black/65 text-[#00f59b] border-[#00f59b]/35'
                  }`}
                >
                  0{idx + 1}
                </span>

                <div
                  className={`p-1.5 px-2 rounded-xs bg-black/65 backdrop-blur-md text-white/90 border border-white/15 flex items-center gap-1 text-[10px] font-mono transition-all duration-300 ${
                    isExpanded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
                  }`}
                >
                  <Maximize2 className="w-3 h-3 text-[#00f59b]" />
                  <span>Enlarge</span>
                </div>
              </div>

              {/* Bottom Sport Identity Overlay */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 xl:p-4 pointer-events-none">
                {isExpanded ? (
                  <div className="flex items-end justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xs bg-[#00f59b] text-black text-xs font-mono font-bold tracking-wider uppercase shadow-lg">
                        <Activity className="w-3.5 h-3.5 shrink-0" />
                        <span>{sportName}</span>
                      </span>

                      {item.title && item.title !== sportName && (
                        <h4 className="font-display font-black text-xl xl:text-2xl text-white tracking-wide leading-tight drop-shadow truncate">
                          {item.title}
                        </h4>
                      )}
                    </div>

                    {tag && (
                      <span className="shrink-0 text-[10px] font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded-xs bg-black/70 text-zinc-200 border border-white/15 backdrop-blur-md">
                        {tag}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-start gap-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[#090d0b]/90 text-[#00f59b] border border-[#00f59b]/35 backdrop-blur-md text-[11px] font-mono font-bold tracking-wider uppercase max-w-full truncate">
                      <Activity className="w-3 h-3 shrink-0" />
                      <span className="truncate">{sportName}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MOBILE & TABLET (<lg): HORIZONTAL SNAP LOOKBOOK RAIL */}
      <div
        ref={mobileRailRef}
        className="flex lg:hidden gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-none"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {sports.map((item, idx) => {
          const sportName = item.category || item.name || item.title || 'Sport';
          const tag = getSportTag(item);

          return (
            <motion.div
              key={item.id || idx}
              whileTap={{ scale: 0.98 }}
              onClick={() => openLightbox(idx)}
              className={`group relative flex-none w-[74vw] sm:w-[44vw] aspect-[3/4] rounded-xl overflow-hidden bg-zinc-950 snap-start cursor-pointer select-none ${
                isToxinActive
                  ? 'border-2 border-[#047857] dark:border-[#00f59b] shadow-[0_0_20px_rgba(4,120,87,0.3)] dark:shadow-[0_0_24px_rgba(0,245,155,0.32)]'
                  : 'border border-[#059669]/30 dark:border-[#00f59b]/30 shadow-md'
              }`}
            >
              <img
                src={item.imageUrl}
                alt={sportName}
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_SPORT_IMAGE;
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/25 pointer-events-none" />

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded-xs bg-black/65 text-[#00f59b] border border-[#00f59b]/35 backdrop-blur-md">
                  0{idx + 1}
                </span>
                <div className="p-1.5 rounded-xs bg-black/65 backdrop-blur-md text-white/90 border border-white/15">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="absolute bottom-3 left-3 right-3 z-10 flex items-end justify-between gap-2 pointer-events-none">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#090d0b]/90 text-[#00f59b] border border-[#00f59b]/40 backdrop-blur-md text-xs font-mono font-bold tracking-wider uppercase shadow-lg">
                  <Activity className="w-3.5 h-3.5 shrink-0" />
                  <span>{sportName}</span>
                </span>
                {tag && (
                  <span className="text-[10px] font-mono text-zinc-200 bg-black/65 px-2 py-1 rounded-xs border border-white/15 backdrop-blur-md truncate">
                    {tag}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* LIGHTBOX MODAL */}
      <AnimatePresence>
        {currentSport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
            onClick={closeLightbox}
          >
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative max-w-4xl w-full bg-[#0c120e] border border-[#00f59b]/40 rounded-lg overflow-hidden shadow-[0_0_60px_rgba(0,245,155,0.25)] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-3 bg-[#131c17] border-b border-[#00f59b]/30">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00f59b]" />
                  <span className="text-xs font-mono font-bold text-[#00f59b] uppercase tracking-wider">
                    ATHLETIC HUD — {currentSport.category || currentSport.name || currentSport.title}
                  </span>
                  <span className="text-xs font-mono text-zinc-400">
                    ({lightboxIndex + 1} of {sports.length})
                  </span>
                </div>

                <button
                  onClick={closeLightbox}
                  type="button"
                  aria-label="Close lightbox"
                  className="p-1.5 rounded-xs text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative max-h-[70vh] w-full bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={currentSport.imageUrl}
                  alt={currentSport.category || currentSport.title}
                  className="max-h-[70vh] w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_SPORT_IMAGE;
                  }}
                />

                {sports.length > 1 && (
                  <>
                    <button
                      onClick={prevLightbox}
                      type="button"
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                      onClick={nextLightbox}
                      type="button"
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-5 py-3.5 bg-[#0c120e] border-t border-[#00f59b]/20 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[#00f59b]/15 text-[#00f59b] border border-[#00f59b]/30 font-mono text-xs font-bold uppercase tracking-wider">
                  <Activity className="w-3.5 h-3.5" />
                  <span>{currentSport.category || currentSport.name || currentSport.title}</span>
                </span>
                <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
                  Use left and right arrow keys to navigate photos
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
