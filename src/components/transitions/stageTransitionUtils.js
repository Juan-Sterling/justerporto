import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Creates a GSAP timeline with uniform ScrollTrigger pin/scrub configuration
 * synchronized 1:1 with Lenis smooth scroll across all stage transitions.
 */
export function createStageTransitionTimeline({
  id,
  trigger,
  end = '+=108%',
  refreshPriority,
}) {
  return gsap.timeline({
    scrollTrigger: {
      id,
      trigger,
      start: 'top top',
      end,
      pin: true,
      pinSpacing: true,
      scrub: true,
      fastScrollEnd: false,
      invalidateOnRefresh: true,
      refreshPriority,
    },
  });
}

/**
 * Replaces a static dead-hold at the tail of a pinned transition with a gentle
 * upward exit glide so unpinning flows continuously into the next section.
 */
export function appendStageExitGlide(
  tl,
  { targets, stageAura, startTime, duration = 0.18 }
) {
  const validTargets = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);
  if (validTargets.length > 0) {
    tl.to(
      validTargets,
      {
        y: -36,
        opacity: 0.85,
        duration,
        ease: 'power1.in',
        force3D: true,
      },
      startTime
    );
  }

  if (stageAura) {
    tl.to(
      stageAura,
      {
        opacity: 0.45,
        duration,
        ease: 'sine.in',
      },
      startTime
    );
  }
}
