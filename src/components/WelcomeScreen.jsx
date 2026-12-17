/**
 * =============================================================================
 * 🎀 BABYMONSTER THEMED WELCOME SCREEN & EXIT ANIMATIONS
 * =============================================================================
 * Komponen ini menyediakan 4 mode animasi exit bertema BABYMONSTER yang
 * didorong oleh GSAP timeline berkecepatan 60/120fps GPU-accelerated:
 *
 * 1. 'sheesh' (AKTIF / DEFAULT):
 *    - Konsep: "SHEESH" — Diagonal Laser Claw Slash & Split Wipe.
 *    - Visual: 3 cakar laser merah neon menyayat diagonal layar, watermark "SHEESH!"
 *              berpijar, lalu 2 panel poligon meluncur menjauh secara agresif.
 *
 * 2. 'batterup':
 *    - Konsep: "BATTER UP" — Double Stadium Blast Doors.
 *    - Visual: Garis laser merah horizontal menyala di tengah, watermark "BATTER UP!"
 *              meledak, lalu pintu atas dan bawah terbuka vertikal dengan heavy inertia.
 *
 * 3. 'drip':
 *    - Konsep: "DRIP" — Bass Drop Chromatic Glitch & Devil Horns Hyper Zoom Tunnel.
 *    - Visual: Micro-shake glitch, teks runtuh cepat, lalu Emblem Devil Horns melesat
 *              zoom-in tembus kamera dengan gelombang kejut radial (shockwave).
 *
 * 4. 'seven':
 *    - Konsep: "7-MEMBERS" — Staggered Concert LED Slits.
 *    - Visual: Layar terbelah 7 kolom vertikal (01 RUKA s.d. 07 CHIQUITA) dengan laser divider,
 *              kemudian meluncur bergantian (selang-seling atas-bawah).
 *
 * CARA MENGGANTI ANIMASI EXIT:
 * Di src/App.jsx, ubah nilai state `exitMode`:
 *   const [exitMode, setExitMode] = useState('sheesh'); // opsi: 'sheesh' | 'batterup' | 'drip' | 'seven'
 * =============================================================================
 */

import React, { useEffect, useRef } from 'react';
import { Code2 } from 'lucide-react';
import gsap from 'gsap';

const GREETINGS = [
  { text: 'こんにちは', lang: 'JP' },
  { text: '안녕하세요', lang: 'KR' },
  { text: 'HELLO', lang: 'EN' },

];

const MEMBERS = ['RUKA', 'PHARITA', 'ASA', 'AHYEON', 'RAMI', 'RORA', 'CHIQUITA'];

/**
 * Measures the exact rendered uppercase glyph height and vertical center offset
 * of the wordmark font so the SVG portal "O" matches BABYM / NSTER in size and baseline alignment.
 */
function measureWordmarkOAlignment(ghostEl, centerEl) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const isTablet = typeof window !== 'undefined' && window.innerWidth >= 640 && window.innerWidth < 1024;
  let scale = isMobile ? 0.104 : (isTablet ? 0.127 : 0.136);
  let y = isMobile ? -3.5 : (isTablet ? -6 : -8.5);
  let minSlotWidth = 0;

  if (!ghostEl || !centerEl) {
    return { scale, y, minSlotWidth };
  }

  const targetSize = centerEl.offsetWidth;
  const boxHeight = ghostEl.offsetHeight;
  if (!targetSize || !boxHeight) {
    return { scale, y, minSlotWidth };
  }

  const cs = window.getComputedStyle(ghostEl);
  const fontSize = parseFloat(cs.fontSize) || boxHeight;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const oMetrics = ctx.measureText('O');
    const oAscent = oMetrics.actualBoundingBoxAscent;
    const oDescent = oMetrics.actualBoundingBoxDescent;

    if (typeof oAscent === 'number' && typeof oDescent === 'number' && oAscent + oDescent > 0) {
      const oInkHeight = oAscent + oDescent;
      scale = oInkHeight / targetSize;
      minSlotWidth = Math.ceil(oInkHeight * 1.06);

      if (
        typeof oMetrics.fontBoundingBoxAscent === 'number' &&
        typeof oMetrics.fontBoundingBoxDescent === 'number'
      ) {
        y = ((oMetrics.fontBoundingBoxAscent - oMetrics.fontBoundingBoxDescent) - (oAscent - oDescent)) / 2;
      } else {
        y = -fontSize * 0.12;
      }

      return { scale, y, minSlotWidth };
    }
  }

  const fallbackHeight = fontSize * 0.66;
  scale = fallbackHeight / targetSize;
  y = -fontSize * 0.12;
  minSlotWidth = Math.ceil(fallbackHeight * 1.06);
  return { scale, y, minSlotWidth };
}

export default function WelcomeScreen({ exitMode = 'sheesh', onStartExit, onComplete }) {
  const containerRef = useRef(null);
  const flashRef = useRef(null);
  const flareRef = useRef(null);

  // Mode 1: Sheesh refs
  const topPanelRef = useRef(null);
  const bottomPanelRef = useRef(null);
  const slashSvgRef = useRef(null);
  const slashMainRef = useRef(null);
  const clawTopRef = useRef(null);
  const clawBottomRef = useRef(null);
  const sheeshBadgeRef = useRef(null);
  const baemonWordmarkRef = useRef(null);
  const baemonInspiredRef = useRef(null);
  const baemonLeftRef = useRef(null);
  const baemonCenterORef = useRef(null);
  const baemonGhostORef = useRef(null);
  const baemonRightRef = useRef(null);
  const baemonOAuraRef = useRef(null);

  // Mode 2: Batter Up refs
  const doorTopRef = useRef(null);
  const doorBottomRef = useRef(null);
  const centerBeamRef = useRef(null);
  const batterBadgeRef = useRef(null);

  // Mode 3: Drip refs
  const dripPanelRef = useRef(null);
  const dripEmblemRef = useRef(null);
  const shockwaveRef = useRef(null);
  const dripBadgeRef = useRef(null);

  // Mode 4: 7-Members refs
  const slitRefs = useRef([]);
  const sevenBadgeRef = useRef(null);

  const onStartExitRef = useRef(onStartExit);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onStartExitRef.current = onStartExit;
    onCompleteRef.current = onComplete;
  });

  const initialGreeting = GREETINGS[0].text;

  useEffect(() => {
    // Prevent background scrolling while welcome screen is active
    document.body.style.overflow = 'hidden';

    let ctx;
    let raf1 = 0;
    let raf2 = 0;
    let cancelled = false;

    const startTimeline = () => {
      if (cancelled) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            document.body.style.overflow = '';
            onCompleteRef.current?.();
          },
        });

      // ------------------------------------------
      // 1. Initial State Setup (All Modes)
      // ------------------------------------------
      gsap.set('.welcome-emblem', { scale: 0, rotation: -25, opacity: 0 });
      gsap.set('.welcome-laser', { scaleX: 0, transformOrigin: 'left center', force3D: true });
      gsap.set('.welcome-dev-word', { maxWidth: '0px', opacity: 0, scale: 0.9, overflow: 'hidden' });
      gsap.set('.welcome-progress-bar', { scaleX: 0, transformOrigin: 'left center', force3D: true });
      gsap.set(flashRef.current, { opacity: 0 });
      gsap.set(flareRef.current, { scale: 0.4, opacity: 0 });

      // Responsive Resolution Inversion helper: Measure exact glyph metrics so O matches BABYM / NSTER
      const applyBaemonOMetrics = (includeBaseTransform) => {
        const { scale, y, minSlotWidth } = measureWordmarkOAlignment(
          baemonGhostORef.current,
          baemonCenterORef.current
        );

        if (baemonGhostORef.current?.parentElement) {
          const slotEl = baemonGhostORef.current.parentElement;
          slotEl.style.minWidth =
            minSlotWidth > baemonGhostORef.current.offsetWidth ? `${minSlotWidth}px` : '';
        }

        if (baemonCenterORef.current) {
          gsap.set(
            baemonCenterORef.current,
            includeBaseTransform
              ? {
                  xPercent: -50,
                  yPercent: -50,
                  x: 0,
                  y,
                  scale,
                  rotation: 0,
                  opacity: 1,
                  transformOrigin: '50% 50%',
                  force3D: true,
                }
              : { scale, y }
          );
        }
      };

      // Mode-specific initial setups
      if (exitMode === 'sheesh') {
        if (slashSvgRef.current) {
          gsap.set(slashSvgRef.current, { opacity: 0 });
          gsap.set('.welcome-slash-path', {
            strokeDasharray: 1400,
            strokeDashoffset: 1400,
          });
        }
        if (sheeshBadgeRef.current) gsap.set(sheeshBadgeRef.current, { scale: 0.7, opacity: 0 });
        if (baemonWordmarkRef.current) gsap.set(baemonWordmarkRef.current, { opacity: 0, scale: 0.88 });
        if (baemonInspiredRef.current) gsap.set(baemonInspiredRef.current, { opacity: 0, y: -8 });
        if (baemonLeftRef.current) gsap.set(baemonLeftRef.current, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1 });
        if (baemonRightRef.current) gsap.set(baemonRightRef.current, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1 });

        applyBaemonOMetrics(true);
        if (baemonOAuraRef.current) gsap.set(baemonOAuraRef.current, { opacity: 0 });
      } else if (exitMode === 'batterup') {
        gsap.set(centerBeamRef.current, { width: '0%', opacity: 0 });
        if (batterBadgeRef.current) gsap.set(batterBadgeRef.current, { scale: 0.7, opacity: 0 });
      } else if (exitMode === 'drip') {
        gsap.set(shockwaveRef.current, { scale: 0.2, opacity: 0 });
        if (dripBadgeRef.current) gsap.set(dripBadgeRef.current, { scale: 0.7, opacity: 0 });
      } else if (exitMode === 'seven') {
        gsap.set('.slit-laser-divider', { opacity: 0 });
        if (sevenBadgeRef.current) gsap.set(sevenBadgeRef.current, { scale: 0.7, opacity: 0 });
      }

      // ------------------------------------------
      // 2. Emblem Pop-in (0.05s)
      // ------------------------------------------
      tl.to('.welcome-emblem', {
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: 0.7,
        ease: 'back.out(2)',
      }, 0.05);

      // ------------------------------------------
      // 3. Progress Counter (0% to 100%)
      // ------------------------------------------
      const progressObj = { value: 0 };
      let lastRounded = -1;
      const progressTexts = containerRef.current?.querySelectorAll('.welcome-progress-text');
      const greetingEls = containerRef.current?.querySelectorAll('.welcome-greeting-text');
      tl.to('.welcome-progress-bar', {
        scaleX: 1,
        duration: 1.95,
        ease: 'power2.inOut',
      }, 0.1);
      tl.to(progressObj, {
        value: 100,
        duration: 1.95,
        ease: 'power2.inOut',
        onUpdate: () => {
          const rounded = Math.round(progressObj.value);
          if (rounded !== lastRounded) {
            lastRounded = rounded;
            if (progressTexts) progressTexts.forEach(t => { t.textContent = `${rounded}%`; });
          }
        },
      }, 0.1);

      // ------------------------------------------
      // 4. Strikethrough laser draw on "MONSTER"
      // ------------------------------------------
      tl.to('.welcome-laser', {
        scaleX: 1,
        duration: 0.6,
        ease: 'power2.inOut',
      }, 0.75);

      tl.to('.welcome-monster', {
        color: '#71717A',
        duration: 0.4,
      }, 0.85);

      // ------------------------------------------
      // 5. Expand "DEVELOPER"
      // ------------------------------------------
      tl.to('.welcome-dev-word', {
        maxWidth: '185px',
        opacity: 1,
        scale: 1,
        duration: 0.65,
        ease: 'power3.out',
        onComplete: () => {
          gsap.set('.welcome-dev-word', { overflow: 'visible' });
        },
      }, 0.95);

      // ------------------------------------------
      // 6. Multilingual Greeting Cross-fades (HELLO -> KR -> JP)
      // ------------------------------------------
      // Switch to Korean
      tl.to('.welcome-greeting-text', {
        opacity: 0,
        y: -14,
        scale: 0.95,
        duration: 0.16,
        ease: 'power2.in',
        onComplete: () => {
          if (greetingEls) greetingEls.forEach(g => { g.textContent = GREETINGS[1].text; });
        },
      }, 0.95);

      tl.to('.welcome-greeting-text', {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.25,
        ease: 'power3.out',
      }, 1.15);

      // Switch to Japanese
      tl.to('.welcome-greeting-text', {
        opacity: 0,
        y: -14,
        scale: 0.95,
        duration: 0.15,
        ease: 'power2.in',
        onComplete: () => {
          if (greetingEls) greetingEls.forEach(g => { g.textContent = GREETINGS[2].text; });
        },
      }, 1.45);

      tl.to('.welcome-greeting-text', {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.22,
        ease: 'power3.out',
      }, 1.60);

      // ==========================================
      // 7. EXIT ANIMATION ROUTER BY THEME
      // ==========================================

      if (exitMode === 'sheesh') {
        // ----------------------------------------
        // MODE 1: "SHEESH" — BABYMONSTER Clear Showcase -> Letters Dissolve -> O Transforms into Portal
        // ----------------------------------------
        // 1. Loading bar finishes: welcome greeting centerpiece fades out smoothly
        tl.to('.welcome-center-stage', {
          opacity: 0,
          scale: 0.94,
          duration: 0.20,
          ease: 'power2.in',
        }, 2.05);

        // Re-sync O metrics once webfont is settled right before the wordmark appears
        tl.call(() => applyBaemonOMetrics(false), null, 2.10);

        // 2. Grand BABYMONSTER Wordmark enters center stage & stays clearly readable for ~0.9s
        if (baemonWordmarkRef.current) {
          tl.to(baemonWordmarkRef.current, {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            ease: 'back.out(1.4)',
          }, 2.15);
        }

        if (baemonInspiredRef.current) {
          tl.to(baemonInspiredRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.32,
            ease: 'power3.out',
          }, 2.22);
        }

        // 3. Letters BABYM, NSTER and "CONCEPT & THEME INSPIRED BY" dissolve away, leaving ONLY the center "O"
        if (baemonInspiredRef.current) {
          tl.to(baemonInspiredRef.current, {
            opacity: 0,
            y: -10,
            duration: 0.25,
            ease: 'power2.in',
          }, 3.00);
        }

        if (baemonLeftRef.current) {
          tl.to(baemonLeftRef.current, {
            xPercent: -90,
            opacity: 0,
            duration: 0.30,
            ease: 'power2.in',
            force3D: true,
          }, 3.00);
        }

        if (baemonRightRef.current) {
          tl.to(baemonRightRef.current, {
            xPercent: 90,
            opacity: 0,
            duration: 0.30,
            ease: 'power2.in',
            force3D: true,
          }, 3.00);
        }

        // 4. Center "O" Awakens: rotates 180° and expands smoothly into full portal scale
        // Finishes 100% cleanly at 3.73s BEFORE the exit fade starts
        if (baemonOAuraRef.current) {
          tl.to(baemonOAuraRef.current, {
            opacity: 0.85,
            duration: 0.35,
            ease: 'power2.out',
          }, 3.25);
        }

        if (baemonCenterORef.current) {
          tl.to(baemonCenterORef.current, {
            scale: 1.0,
            rotation: 180,
            y: 0,
            duration: 0.48,
            ease: 'power3.out',
            force3D: true,
          }, 3.25);
        }

        // 5. THE SHEESH CLAW SLASH (Option 4):
        // O finishes rotating 180° and expanding cleanly at 3.73s.
        // Immediately at 3.73s, the 3-claw neon laser slashes diagonally across the screen!
        const slashTime = 3.73;

        // Micro-impact rumble on screen container
        tl.to(containerRef.current, { scale: 0.99, duration: 0.08, ease: 'power2.out' }, slashTime);

        // Ignite Laser SVG & Impact Flare
        if (slashSvgRef.current) tl.set(slashSvgRef.current, { opacity: 1 }, slashTime + 0.04);
        if (flareRef.current) {
          tl.to(flareRef.current, { opacity: 0.9, scale: 1.3, duration: 0.12, ease: 'power2.out' }, slashTime + 0.04);
        }

        // 3-Claw Laser lines draw across diagonally with blazing GPU strokes
        if (slashSvgRef.current) {
          tl.to('.welcome-slash-path', {
            strokeDashoffset: 0,
            duration: 0.18,
            ease: 'power4.inOut',
          }, slashTime + 0.04);
        }

        // High-energy Crimson Flash across screen
        if (flashRef.current) {
          tl.to(flashRef.current, { opacity: 0.45, duration: 0.06, ease: 'power2.in' }, slashTime + 0.10);
          tl.to(flashRef.current, { opacity: 0, duration: 0.20, ease: 'power2.out' }, slashTime + 0.16);
        }

        // "SHEESH!" Impact Typography pops in
        if (sheeshBadgeRef.current) {
          tl.to(sheeshBadgeRef.current, { opacity: 1, scale: 1, duration: 0.15, ease: 'back.out(2)' }, slashTime + 0.08);
        }

        // 6. Split Moment: Right as the laser completes cutting through (~3.90s)
        const splitTime = slashTime + 0.16;

        // Trigger Hero entrance
        tl.call(() => { onStartExitRef.current?.(); }, null, splitTime);
        tl.set(containerRef.current, { pointerEvents: 'none' }, splitTime);

        // The two sliced panels aggressively fly apart diagonally along the cut angle
        if (topPanelRef.current) {
          tl.to(topPanelRef.current, {
            xPercent: -35,
            yPercent: -30,
            opacity: 0,
            duration: 0.55,
            ease: 'power3.in',
            force3D: true,
          }, splitTime);
        }

        if (bottomPanelRef.current) {
          tl.to(bottomPanelRef.current, {
            xPercent: 35,
            yPercent: 30,
            opacity: 0,
            duration: 0.55,
            ease: 'power3.in',
            force3D: true,
          }, splitTime);
        }

        // Center O and Aura dissolve cleanly under the flash so Hero's BaemonPortalO can animate in
        if (baemonCenterORef.current) {
          tl.to(baemonCenterORef.current, {
            opacity: 0,
            scale: 1.12,
            duration: 0.16,
            ease: 'power2.out',
            force3D: true,
          }, splitTime);
        }
        if (baemonOAuraRef.current) {
          tl.to(baemonOAuraRef.current, {
            opacity: 0,
            scale: 1.35,
            duration: 0.18,
            ease: 'power2.out',
          }, splitTime);
        }

        // Laser lines, watermark, and flare dissipate
        if (sheeshBadgeRef.current) {
          tl.to(sheeshBadgeRef.current, { scale: 1.5, opacity: 0, duration: 0.38, ease: 'power2.out' }, splitTime + 0.08);
        }
        if (slashSvgRef.current) {
          tl.to(slashSvgRef.current, { scale: 1.08, opacity: 0, duration: 0.38, ease: 'power2.out' }, splitTime + 0.08);
        }
        if (flareRef.current) {
          tl.to(flareRef.current, { scale: 1.6, opacity: 0, duration: 0.42, ease: 'power2.out' }, splitTime + 0.04);
        }

      } else if (exitMode === 'batterup') {
        // ----------------------------------------
        // MODE 2: "BATTER UP" — Double Stadium Blast Doors
        // ----------------------------------------
        tl.to(containerRef.current, { scale: 0.992, duration: 0.08, ease: 'power2.out' }, 2.78);

        tl.call(() => { onStartExitRef.current?.(); }, null, 2.85);

        // Center horizontal laser beam expands across
        tl.to(centerBeamRef.current, {
          width: '100%',
          opacity: 1,
          duration: 0.16,
          ease: 'power3.inOut',
        }, 2.82);

        // Crimson Flash on blast
        tl.to(flashRef.current, { opacity: 0.45, duration: 0.06, ease: 'power2.in' }, 2.92);
        tl.to(flashRef.current, { opacity: 0, duration: 0.2, ease: 'power2.out' }, 2.98);

        if (batterBadgeRef.current) {
          tl.to(batterBadgeRef.current, { opacity: 1, scale: 1, duration: 0.15, ease: 'back.out(2)' }, 2.90);
        }

        const doorSplitTime = 3.00;
        tl.set(containerRef.current, { pointerEvents: 'none' }, doorSplitTime);

        // Top door shoots up
        tl.to(doorTopRef.current, {
          yPercent: -102,
          duration: 0.62,
          ease: 'power4.inOut',
        }, doorSplitTime);

        // Bottom door shoots down
        tl.to(doorBottomRef.current, {
          yPercent: 102,
          duration: 0.62,
          ease: 'power4.inOut',
        }, doorSplitTime);

        // Center beam blossoms and dissolves
        tl.to(centerBeamRef.current, {
          scaleY: 15,
          opacity: 0,
          duration: 0.38,
          ease: 'power3.out',
        }, doorSplitTime + 0.04);

        if (batterBadgeRef.current) {
          tl.to(batterBadgeRef.current, { scale: 1.8, opacity: 0, duration: 0.42, ease: 'power3.out' }, doorSplitTime + 0.04);
        }

      } else if (exitMode === 'drip') {
        // ----------------------------------------
        // MODE 3: "DRIP" — Bass Drop Glitch & Emblem Hyper Zoom Tunnel
        // ----------------------------------------
        // Micro-glitch shake build-up
        tl.to(containerRef.current, { x: -4, duration: 0.03, ease: 'none' }, 2.70);
        tl.to(containerRef.current, { x: 5, duration: 0.03, ease: 'none' }, 2.73);
        tl.to(containerRef.current, { x: -3, duration: 0.03, ease: 'none' }, 2.76);
        tl.to(containerRef.current, { x: 3, duration: 0.03, ease: 'none' }, 2.79);
        tl.to(containerRef.current, { x: 0, duration: 0.03, ease: 'none' }, 2.82);

        tl.call(() => { onStartExitRef.current?.(); }, null, 2.86);

        // Heavy bass drop flash
        tl.to(flashRef.current, { opacity: 0.5, duration: 0.08, ease: 'power2.in' }, 2.86);
        tl.to(flashRef.current, { opacity: 0, duration: 0.25, ease: 'power2.out' }, 2.94);

        // Collapse texts, loading bar, and equalizer
        tl.to('.drip-collapse', {
          scale: 0.65,
          opacity: 0,
          duration: 0.16,
          ease: 'power2.in',
        }, 2.86);

        // DRIP Badge
        if (dripBadgeRef.current) {
          tl.to(dripBadgeRef.current, { opacity: 1, scale: 1, duration: 0.15, ease: 'back.out(2)' }, 2.88);
          tl.to(dripBadgeRef.current, { scale: 2.2, opacity: 0, duration: 0.45, ease: 'power3.out' }, 2.98);
        }

        // Devil Horns Emblem zooms exponentially into the camera
        tl.set(dripEmblemRef.current, { zIndex: 60 }, 2.86);
        tl.to(dripEmblemRef.current, {
          scale: 30,
          rotate: 15,
          opacity: 0,
          duration: 0.58,
          ease: 'expo.in',
        }, 2.90);

        // Shockwave ring explosion
        tl.set(shockwaveRef.current, { opacity: 1, scale: 0.3 }, 2.88);
        tl.to(shockwaveRef.current, {
          scale: 5,
          opacity: 0,
          duration: 0.52,
          ease: 'power3.out',
        }, 2.90);

        // Entire screen fades into Hero
        tl.to(containerRef.current, {
          opacity: 0,
          duration: 0.45,
          ease: 'power3.inOut',
          pointerEvents: 'none',
        }, 3.08);

      } else if (exitMode === 'seven') {
        // ----------------------------------------
        // MODE 4: "7-MEMBERS" — Staggered Concert LED Slits
        // ----------------------------------------
        tl.to(containerRef.current, { scale: 0.99, duration: 0.08, ease: 'power2.out' }, 2.78);

        tl.call(() => { onStartExitRef.current?.(); }, null, 2.86);

        // Vertical laser dividers ignite
        tl.to('.slit-laser-divider', {
          opacity: 1,
          duration: 0.12,
          ease: 'power2.out',
        }, 2.82);

        // Flash
        tl.to(flashRef.current, { opacity: 0.4, duration: 0.06, ease: 'power2.in' }, 2.88);
        tl.to(flashRef.current, { opacity: 0, duration: 0.18, ease: 'power2.out' }, 2.94);

        if (sevenBadgeRef.current) {
          tl.to(sevenBadgeRef.current, { opacity: 1, scale: 1, duration: 0.15, ease: 'back.out(2)' }, 2.90);
        }

        const sevenTime = 2.96;
        tl.set(containerRef.current, { pointerEvents: 'none' }, sevenTime);

        // Staggered vertical slide (alternating up and down)
        slitRefs.current.forEach((slitEl, i) => {
          if (!slitEl) return;
          const isUp = i % 2 === 0;
          tl.to(slitEl, {
            yPercent: isUp ? -110 : 110,
            duration: 0.6,
            ease: 'power4.inOut',
          }, sevenTime + i * 0.045);
        });

        if (sevenBadgeRef.current) {
          tl.to(sevenBadgeRef.current, { scale: 1.8, opacity: 0, duration: 0.42, ease: 'power3.out' }, sevenTime + 0.15);
        }
      }

      }, containerRef);
    };

    // Wait for initial paint before starting GSAP timeline so frame 0 is visibly painted first
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(startTimeline);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      document.body.style.overflow = '';
      if (ctx) ctx.revert();
    };
  }, [exitMode]);

  // Center stage greeting & progress block (rendered once in sheesh mode, or inside panels for split modes)
  const renderCenterStage = (panelId, options = {}) => (
    <div className="welcome-center-stage relative z-10 my-auto flex flex-col items-center justify-center text-center px-4 will-change-transform">
      {/* Devil Horns Crown Motif + Monogram */}
      <div
        ref={options.isDrip ? dripEmblemRef : null}
        className="welcome-emblem relative mb-5 flex flex-col items-center will-change-transform"
      >
        {/* Stylized Devil Horns (Iconic BABYMONSTER Motif) */}
        <div className="flex items-center justify-between w-16 -mb-1 px-1 text-[#E11D2E] filter drop-shadow-[0_0_8px_rgba(225,29,46,0.5)] dark:drop-shadow-[0_0_12px_rgba(225,29,46,0.9)]">
          <svg className="w-6 h-6 -rotate-12 transform" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C9 7 4 14 3 22C7 19 11 15 12 2Z" />
          </svg>
          <svg className="w-6 h-6 rotate-12 transform scale-x-[-1]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C9 7 4 14 3 22C7 19 11 15 12 2Z" />
          </svg>
        </div>

        {/* Badge Container */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#090909] border border-[#E11D2E]/40 dark:border-[#E11D2E]/50 shadow-xl shadow-[#E11D2E]/15 dark:shadow-2xl dark:shadow-[#E11D2E]/30 relative group">
          <div className="absolute inset-0 rounded-2xl bg-[#E11D2E]/10 dark:bg-[#E11D2E]/20 pointer-events-none" />
          <Code2 className="w-8 h-8 text-[#E11D2E] relative z-10" />
        </div>
      </div>

      {/* Dynamic Multilingual Greeting Headline (EN -> KR -> JP) with Red Glow */}
      <div className={`min-h-[5.5rem] sm:min-h-[7.5rem] md:min-h-[9rem] lg:min-h-[11rem] flex items-center justify-center py-2 sm:py-3 ${options.isDrip ? 'drip-collapse' : ''}`}>
        <p
          className="welcome-greeting-text font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight text-[#09090B] dark:text-white [text-shadow:0_0_25px_rgba(225,29,46,0.3)] dark:[text-shadow:0_0_35px_rgba(225,29,46,0.6)] select-none will-change-transform leading-[1.15] pt-1 sm:pt-2"
        >
          {initialGreeting}
        </p>
      </div>

      {/* Catchphrase Homage: "BABY, I'M A MONSTER -> DEVELOPER" */}
      <div className={`mt-2.5 flex items-center justify-center font-mono text-[11px] sm:text-sm md:text-base select-none max-w-full px-1 ${options.isDrip ? 'drip-collapse' : ''}`}>
        {/* Opening Quote */}
        <span className="text-[#E11D2E] font-bold text-sm sm:text-base select-none">"</span>

        {/* Intro Text */}
        <span className="tracking-wider sm:tracking-widest uppercase font-bold text-[#09090B] dark:text-white ml-0.5 sm:ml-1">
          BABY, I'M A
        </span>

        {/* MONSTER word: starts white, dims to gray with GSAP */}
        <span className="relative inline-flex items-center px-1 font-bold uppercase tracking-wider sm:tracking-widest">
          <span className="welcome-monster text-[#09090B] dark:text-white transition-colors duration-300">
            MONSTER
          </span>
          {/* Animated Red Strikethrough Line (GSAP drawn laser via GPU scaleX) */}
          <span
            className="welcome-laser w-full absolute left-0 h-[2px] sm:h-[2.5px] bg-[#E11D2E] rounded-full shadow-[0_0_8px_rgba(225,29,46,0.9)] will-change-transform"
            style={{ top: '50%', transform: 'translateY(-50%) scaleX(0)', transformOrigin: 'left center' }}
            aria-hidden="true"
          />
        </span>

        {/* Smoothly expanding DEVELOPER Word */}
        <span className="welcome-dev-word inline-flex items-center overflow-hidden py-3 -my-3 pr-3 -mr-3 will-change-transform">
          <span className="pl-0.5 sm:pl-1.5 tracking-wider sm:tracking-widest uppercase font-extrabold text-[#E11D2E] whitespace-nowrap [text-shadow:0_0_5px_rgba(225,29,46,0.75),0_0_12px_rgba(225,29,46,0.45)]">
            DEVELOPER
          </span>
        </span>

        {/* Closing Quote */}
        <span className="text-[#E11D2E] font-bold text-sm sm:text-base select-none">"</span>
      </div>

      {/* 7-Member Pulsing Equalizer Bars (Homage to 7 Members) */}
      <div className={`flex items-center justify-center gap-1.5 h-6 my-4 ${options.isDrip ? 'drip-collapse' : ''}`} title="7 Members Equalizer">
        {[45, 80, 100, 65, 90, 55, 85].map((height, i) => (
          <span
            key={`${panelId}-eq-${i}`}
            className="w-1 bg-gradient-to-t from-[#E11D2E] to-[#FF4D5E] rounded-full animate-pulse shadow-[0_0_6px_rgba(225,29,46,0.4)] dark:shadow-[0_0_8px_rgba(225,29,46,0.9)]"
            style={{
              height: `${height}%`,
              animationDuration: `${0.6 + (i % 4) * 0.18}s`,
              animationDelay: `${i * 0.08}s`,
            }}
          />
        ))}
      </div>

      {/* Portfolio Title: Juan Sterling — Personal Portfolio */}
      <div className={`flex flex-col items-center justify-center text-center ${options.isDrip ? 'drip-collapse' : ''}`}>
        <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#09090B] dark:text-white leading-tight drop-shadow-sm">
          Juan Sterling
        </h2>
        <div className="flex items-center justify-center gap-2 mt-1 select-none">
          <span className="h-[1.5px] w-5 sm:w-7 bg-gradient-to-r from-transparent to-[#E11D2E]" aria-hidden="true" />
          <p className="font-mono text-xs sm:text-sm tracking-[0.22em] uppercase font-bold text-[#E11D2E]">
            Personal Portfolio
          </p>
          <span className="h-[1.5px] w-5 sm:w-7 bg-gradient-to-l from-transparent to-[#E11D2E]" aria-hidden="true" />
        </div>
      </div>

      {/* Laser Loading Bar (Batter Up Theme) */}
      <div className={`mt-8 w-full max-w-sm sm:max-w-md space-y-2.5 ${options.isDrip ? 'drip-collapse' : ''}`}>
        <div className="w-full h-2 sm:h-2.5 bg-[#E4E4E7] dark:bg-[#1F1F23] rounded-full overflow-hidden relative p-[1px] border border-[#E4E4E7] dark:border-[#2A2A2A]">
          <div className="welcome-progress-bar w-full h-full origin-left rounded-full bg-gradient-to-r from-[#E11D2E] via-[#FF3B4D] to-[#FF4D5E] shadow-[0_0_12px_rgba(225,29,46,0.6)] dark:shadow-[0_0_16px_rgba(225,29,46,0.95)] will-change-transform" />
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-[#71717A] dark:text-[#A1A1AA]">
          <span className="tracking-wider font-medium">BATTER UP // LOADING</span>
          <span className="welcome-progress-text text-[#09090B] dark:text-white font-bold">0%</span>
        </div>
      </div>
    </div>
  );

  // Reusable visual layout rendered inside the cut panels
  const renderPanelContent = (panelId, options = {}) => (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-12 select-none relative">
      {/* 1. Ambient Crimson Glow (Pure radial gradient, zero runtime blur filter) */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[26rem] sm:w-[44rem] h-[26rem] sm:h-[44rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,46,0.12)_0%,rgba(225,29,46,0.04)_45%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(225,29,46,0.22)_0%,rgba(225,29,46,0.07)_45%,transparent_70%)] pointer-events-none"
        aria-hidden="true"
      />

      {/* 2. Top Bar: Baemon Inspired System Tag */}
      <div className={`relative z-10 w-full flex items-center justify-between text-xs font-mono ${options.isDrip ? 'drip-collapse' : ''}`}>
        <div className="flex items-center">
          <span className="tracking-widest uppercase text-[11px] text-zinc-800 dark:text-zinc-200 font-bold">
            BAEMON
          </span>
        </div>

        <div className="text-[11px] font-mono tracking-widest text-zinc-600 dark:text-zinc-300 font-medium">
          MONSTIEZ
        </div>
      </div>

      {/* 3. Centerpiece: BABYMONSTER Inspired Welcome Stage */}
      {!options.chromeOnly && renderCenterStage(panelId, options)}

      {/* 4. Bottom Footer: Baemon Swagger */}
      <div className={`relative z-10 w-full flex items-center justify-between text-[11px] font-mono text-zinc-600 dark:text-zinc-300 font-medium ${options.isDrip ? 'drip-collapse' : ''}`}>
        <span>DESIGN INSPIRED BY BABYMONSTER</span>
        <span className="hidden sm:inline"></span>
        <span>INDONESIA</span>
      </div>
    </div>
  );

  return (
    <aside
      ref={containerRef}
      aria-label="Welcome Screen"
      className="fixed inset-0 z-[9999] overflow-hidden pointer-events-auto bg-transparent select-none will-change-transform"
    >
      {/* ---------------------------------------------------- */}
      {/* MODE 1: "SHEESH" — Diagonal Claw / Laser Slash Split */}
      {/* ---------------------------------------------------- */}
      {exitMode === 'sheesh' && (
        <>
          {/* Upper-Left Sliced Panel */}
          <div
            ref={topPanelRef}
            className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#0f1117] overflow-hidden will-change-transform"
            style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 65.2%, 0% 35.2%)' }}
          >
            {renderPanelContent('top', { chromeOnly: true })}
          </div>

          {/* Lower-Right Sliced Panel */}
          <div
            ref={bottomPanelRef}
            aria-hidden="true"
            className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#0f1117] overflow-hidden will-change-transform"
            style={{ clipPath: 'polygon(0% 34.8%, 100% 64.8%, 100% 100%, 0% 100%)' }}
          >
            {renderPanelContent('bottom', { chromeOnly: true })}
          </div>

          {/* Single Center Stage Layer (fades out before panels split, avoiding 2x duplicate DOM/GPU work) */}
          <div className="absolute inset-0 z-20 flex items-center justify-center p-4 sm:p-12 pointer-events-none select-none">
            {renderCenterStage('sheesh')}
          </div>

          {/* Grand BABYMONSTER -> O Transformation Stage (z-45, dead center) */}
          <div
            ref={baemonWordmarkRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-45 pointer-events-none select-none inline-flex items-center justify-center opacity-0 will-change-transform font-display font-black uppercase text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-black dark:text-[#E11D2E] whitespace-nowrap leading-none tracking-normal"
            aria-label="BABYMONSTER"
          >
            {/* Top Subtitle Credit: "CONCEPT & THEME INSPIRED BY" */}
            <div
              ref={baemonInspiredRef}
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 sm:mb-3.5 flex items-center justify-center whitespace-nowrap font-mono text-[9px] sm:text-[11px] md:text-xs font-semibold uppercase tracking-[0.25em] sm:tracking-[0.32em] text-zinc-500 dark:text-zinc-400 opacity-0 pointer-events-none select-none will-change-transform"
            >
              CONCEPT & THEME INSPIRED BY
            </div>

            {/* Left Wing: "BABYM" */}
            <span
              ref={baemonLeftRef}
              className="inline-block will-change-transform"
            >
              BABYM
            </span>

            {/* Center Focal Point: The Baemon "O" Portal Icon */}
            <span
              className="relative inline-flex items-center justify-center leading-none"
            >
              {/* Ghost 'O' sets 100% native font metrics (height, width, baseline, kerning) in normal layout flow */}
              <span ref={baemonGhostORef} className="invisible select-none" aria-hidden="true">O</span>

              {/* High-Resolution Portal Container: Rendered at FULL portal dimensions (w-[190px] sm:w-[250px] lg:w-[350px]) */}
              {/* Eliminates raster stretch blur by animating from exact glyph scale up to 1.0 (never exceeding 1:1 pixel resolution!) */}
              <div
                ref={baemonCenterORef}
                className="absolute top-1/2 left-1/2 w-[190px] h-[190px] sm:w-[250px] sm:h-[250px] lg:w-[350px] lg:h-[350px] flex items-center justify-center will-change-transform transform-gpu pointer-events-none"
                style={{ transformOrigin: '50% 50%' }}
              >
                {/* Concentrated Crimson Aperture Glow */}
                <div
                  ref={baemonOAuraRef}
                  className="absolute w-44 h-44 sm:w-60 sm:h-60 lg:w-80 lg:h-80 rounded-full bg-radial from-[#FF3B4D]/35 via-[#E11D2E]/15 to-transparent blur-xl pointer-events-none opacity-0 will-change-transform transform-gpu"
                />

                {/* The Baemon Split "O" Vector Master (100% vector, geometricPrecision) */}
                <div className="w-[190px] h-[190px] sm:w-[250px] sm:h-[250px] lg:w-[350px] lg:h-[350px] flex items-center justify-center">
                  <svg
                    viewBox="25 25 350 350"
                    className="w-full h-full overflow-visible pointer-events-none transform-gpu"
                    shapeRendering="geometricPrecision"
                    aria-hidden="true"
                  >
                    {/* Left half */}
                    <path
                      d="M 188 25.41 A 175 175 0 0 0 188 374.59 L 188 294.24 A 95 95 0 0 1 188 105.76 Z"
                      className="fill-black dark:fill-[#E11D2E] transition-colors duration-200"
                    />
                    {/* Right half */}
                    <path
                      d="M 212 25.41 A 175 175 0 0 1 212 374.59 L 212 294.24 A 95 95 0 0 0 212 105.76 Z"
                      className="fill-black dark:fill-[#E11D2E] transition-colors duration-200"
                    />
                  </svg>
                </div>
              </div>
            </span>

            {/* Right Wing: "NSTER" */}
            <span
              ref={baemonRightRef}
              className="inline-block will-change-transform"
            >
              NSTER
            </span>
          </div>

          {/* 3-Claw Laser Slash SVG (Layered strokes instead of runtime SVG drop-shadow filters) */}
          <svg
            ref={slashSvgRef}
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-50 opacity-0 overflow-visible will-change-transform"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="laser-core-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF4D5E" />
                <stop offset="50%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#E11D2E" />
              </linearGradient>
            </defs>

            <path
              d="M -50 250 L 1050 580"
              stroke="#E11D2E"
              strokeWidth="12"
              strokeLinecap="round"
              className="welcome-slash-path"
              opacity="0.24"
            />
            <path
              ref={clawTopRef}
              d="M -50 250 L 1050 580"
              stroke="#E11D2E"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="welcome-slash-path"
              opacity="0.85"
            />
            <path
              d="M -100 320 L 1100 680"
              stroke="#FF4D5E"
              strokeWidth="18"
              strokeLinecap="round"
              className="welcome-slash-path"
              opacity="0.26"
            />
            <path
              ref={slashMainRef}
              d="M -100 320 L 1100 680"
              stroke="url(#laser-core-grad)"
              strokeWidth="6"
              strokeLinecap="round"
              className="welcome-slash-path"
            />
            <path
              d="M -50 420 L 1050 750"
              stroke="#E11D2E"
              strokeWidth="12"
              strokeLinecap="round"
              className="welcome-slash-path"
              opacity="0.24"
            />
            <path
              ref={clawBottomRef}
              d="M -50 420 L 1050 750"
              stroke="#E11D2E"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="welcome-slash-path"
              opacity="0.85"
            />
          </svg>

          {/* "SHEESH!" Impact Typography */}
          <div
            ref={sheeshBadgeRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-55 pointer-events-none select-none text-center opacity-0 will-change-transform"
            aria-hidden="true"
          >
            <span className="font-display text-5xl sm:text-7xl md:text-8xl font-black italic tracking-widest text-white [text-shadow:0_0_25px_rgba(225,29,46,0.9)]">
              SHEESH!
            </span>
          </div>
        </>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODE 2: "BATTER UP" — Double Stadium Blast Doors     */}
      {/* ---------------------------------------------------- */}
      {exitMode === 'batterup' && (
        <>
          {/* Top Door (Retracts Upward) */}
          <div
            ref={doorTopRef}
            className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#0f1117] overflow-hidden will-change-transform"
            style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 50.2%, 0% 50.2%)' }}
          >
            {renderPanelContent('top')}
          </div>

          {/* Bottom Door (Retracts Downward) */}
          <div
            ref={doorBottomRef}
            aria-hidden="true"
            className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#0f1117] overflow-hidden will-change-transform"
            style={{ clipPath: 'polygon(0% 49.8%, 100% 49.8%, 100% 100%, 0% 100%)' }}
          >
            {renderPanelContent('bottom')}
          </div>

          {/* Center Horizontal Laser Energy Beam */}
          <div
            ref={centerBeamRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[4px] bg-white rounded-full z-40 pointer-events-none shadow-[0_0_15px_#E11D2E,0_0_35px_#FF3B4D] will-change-transform"
            style={{ width: '0%' }}
            aria-hidden="true"
          />

          {/* "BATTER UP!" Stencil Typography */}
          <div
            ref={batterBadgeRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none select-none text-center opacity-0"
            aria-hidden="true"
          >
            <span className="font-display text-5xl sm:text-7xl md:text-8xl font-black uppercase tracking-widest text-[#E11D2E] drop-shadow-[0_0_20px_#FFFFFF] drop-shadow-[0_0_40px_rgba(225,29,46,0.9)]">
              BATTER UP!
            </span>
          </div>
        </>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODE 3: "DRIP" — Bass Drop Glitch & Emblem Zoom      */}
      {/* ---------------------------------------------------- */}
      {exitMode === 'drip' && (
        <div
          ref={dripPanelRef}
          className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#0f1117] overflow-hidden will-change-transform"
        >
          {renderPanelContent('drip', { isDrip: true })}

          {/* Radial Shockwave Explosion Ring */}
          <div
            ref={shockwaveRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border-4 border-[#E11D2E] shadow-[0_0_35px_#E11D2E] opacity-0 pointer-events-none z-35 will-change-transform"
            aria-hidden="true"
          />

          {/* "DRIP!" Watermark */}
          <div
            ref={dripBadgeRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none select-none text-center opacity-0"
            aria-hidden="true"
          >
            <span className="font-display text-6xl sm:text-8xl md:text-9xl font-black italic tracking-widest text-[#E11D2E] drop-shadow-[0_0_30px_#FF3B4D] drop-shadow-[0_0_60px_#E11D2E]">
              DRIP!
            </span>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODE 4: "7-MEMBERS" — Staggered Concert LED Slits    */}
      {/* ---------------------------------------------------- */}
      {exitMode === 'seven' && (
        <>
          {MEMBERS.map((memberName, i) => {
            const leftPct = i * (100 / 7);
            const rightPct = (i + 1) * (100 / 7) + 0.15; // tiny overlap to prevent hairline
            return (
              <div
                key={`slit-${memberName}`}
                ref={(el) => (slitRefs.current[i] = el)}
                className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#0f1117] overflow-hidden will-change-transform"
                style={{
                  clipPath: `polygon(${leftPct}% 0%, ${rightPct}% 0%, ${rightPct}% 100%, ${leftPct}% 100%)`,
                }}
                aria-hidden={i > 0 ? 'true' : undefined}
              >
                {renderPanelContent(`slit-${i}`)}

                {/* Vertical Laser Divider Line */}
                {i < 6 && (
                  <div
                    className="slit-laser-divider absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#E11D2E] via-[#FFFFFF] to-[#E11D2E] shadow-[0_0_10px_#E11D2E] pointer-events-none z-30 opacity-0"
                    style={{ left: `${(i + 1) * (100 / 7)}%` }}
                  />
                )}

                {/* Member Badge at bottom of each slit */}
                <div
                  className="absolute bottom-16 sm:bottom-20 z-20 pointer-events-none text-center font-mono text-[9px] sm:text-[11px] font-bold tracking-widest text-[#E11D2E]/80"
                  style={{
                    left: `${leftPct}%`,
                    width: `${100 / 7}%`,
                  }}
                >
                  0{i + 1} {memberName}
                </div>
              </div>
            );
          })}

          {/* "7 MONSTERS" Watermark */}
          <div
            ref={sevenBadgeRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none select-none text-center opacity-0"
            aria-hidden="true"
          >
            <span className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-widest text-white drop-shadow-[0_0_20px_#E11D2E] drop-shadow-[0_0_40px_#E11D2E]">
              7 MONSTERS
            </span>
          </div>
        </>
      )}

      {/* Global Crimson Flash Overlay (Impact FX) */}
      <div
        ref={flashRef}
        className="absolute inset-0 bg-[#E11D2E] opacity-0 pointer-events-none z-60"
        aria-hidden="true"
      />

      {/* Global Impact Center Flare (Radial gradient, zero runtime blur filter) */}
      <div
        ref={flareRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[24rem] sm:w-[36rem] h-[24rem] sm:h-[36rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,46,0.32)_0%,rgba(225,29,46,0.12)_45%,transparent_72%)] opacity-0 pointer-events-none z-58 will-change-transform"
        aria-hidden="true"
      />
    </aside>
  );
}
