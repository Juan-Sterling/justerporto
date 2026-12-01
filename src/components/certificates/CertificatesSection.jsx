import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import {
  Award,
  ExternalLink,
  Maximize2,
  FileCheck,
  GraduationCap,
  Download,
  X
} from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import TechBadge from '../TechBadge';
import { useInView } from '../../hooks/useInView';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';

function getIssuerIcon(category = '') {
  if (category.toLowerCase().includes('academic') || category.toLowerCase().includes('dean')) {
    return <GraduationCap className="w-4 h-4 text-[#E11D2E]" />;
  }
  return <Award className="w-4 h-4 text-[#E11D2E]" />;
}

function formatIndex(num) {
  return String(num).padStart(2, '0');
}

function StackingCertificateCard({
  cert,
  index,
  total,
  progress,
  range,
  targetScale,
  shouldReduceMotion,
  onOpenPreview,
}) {
  const isLast = index === total - 1;
  const scale = useTransform(progress, range, [1, shouldReduceMotion ? 1 : targetScale]);
  const dimOpacity = useTransform(
    progress,
    range,
    [0, shouldReduceMotion || isLast ? 0 : Math.min(0.65, (total - 1 - index) * 0.18)]
  );

  const hasImage = Boolean(cert.image && cert.image.trim() !== '');
  const cardNumber = formatIndex(index + 1);
  const totalLabel = formatIndex(total);

  return (
    <div
      style={{
        '--stack-index': index,
        zIndex: index + 1,
      }}
      className="sticky top-[calc(76px+var(--stack-index)*12px)] sm:top-[calc(86px+var(--stack-index)*16px)] lg:top-[calc(92px+var(--stack-index)*22px)]"
    >
      <motion.article
        style={{
          scale,
          transformOrigin: 'top center',
        }}
        className="relative rounded-2xl bg-white dark:bg-[#141416] border border-[#E4E4E7] dark:border-[#27272A] shadow-lg shadow-black/5 dark:shadow-black/45 overflow-hidden will-change-transform transition-colors duration-200 min-h-[460px] sm:min-h-[480px] lg:min-h-[380px] flex flex-col"
      >
        {/* Subtle top accent bar */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#E11D2E] via-[#E11D2E]/40 to-transparent" />

        {/* Compact Top Peek Strip: stays readable as cards stack */}
        <div className="px-4 sm:px-7 py-2.5 sm:py-3 border-b border-[#E4E4E7] dark:border-[#242429] bg-[#FAFAFA] dark:bg-[#18181B] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono text-[11px] font-bold text-[#E11D2E] shrink-0">
              {cardNumber} · {totalLabel}
            </span>
            <span className="text-[#D4D4D8] dark:text-[#3F3F46] text-xs shrink-0" aria-hidden="true">
              |
            </span>
            <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-[#52525B] dark:text-[#D4D4D8] truncate">
              {cert.category || 'Credential'}
            </span>
            <span className="hidden sm:inline text-[#A1A1AA] dark:text-[#52525B] text-xs shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-[11px] font-mono text-[#71717A] dark:text-[#A1A1AA] truncate">
              {cert.title}
            </span>
          </div>

          <span className="text-[11px] font-mono text-[#71717A] dark:text-[#A1A1AA] shrink-0">
            {cert.issueDate}
          </span>
        </div>

        {/* Option A: Horizontal Split Card on Desktop, Compact Vertical Stack on Mobile */}
        <div className="p-4 sm:p-6 lg:p-7 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-7 items-stretch">
          {/* Certificate Preview Column (Top on Mobile, Right on Desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-5 flex flex-col">
            <div className="relative w-full h-40 sm:h-52 lg:h-full lg:min-h-[250px] rounded-xl overflow-hidden border border-[#E4E4E7] dark:border-[#26262B] bg-[#F4F4F5] dark:bg-[#0D0D10] group/preview">
              {hasImage ? (
                <>
                  <img
                    src={optimizeCloudinaryUrl(cert.image)}
                    alt={`${cert.title} preview`}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover/preview:scale-105 cursor-pointer"
                    onClick={() => onOpenPreview(cert)}
                  />
                  <button
                    type="button"
                    onClick={() => onOpenPreview(cert)}
                    className="absolute inset-0 bg-black/45 opacity-0 group-hover/preview:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 text-white text-xs font-mono cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4 text-[#E11D2E]" />
                    <span>Inspect Fullscreen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPreview(cert)}
                    aria-label={`Inspect ${cert.title} fullscreen`}
                    className="lg:hidden absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/75 text-white text-[11px] font-mono border border-white/15 cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3 text-[#E11D2E]" />
                    <span>Preview</span>
                  </button>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center select-none bg-gradient-to-br from-[#FAFAFA] via-[#F4F4F5] to-[#EAEAEA] dark:from-[#131316] dark:via-[#0F0F12] dark:to-[#0A0A0C]">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#1E1E22] border border-[#E4E4E7] dark:border-[#33333A] flex items-center justify-center mb-2 shadow-xs">
                    <FileCheck className="w-4 h-4 text-[#E11D2E]" />
                  </div>
                  <p className="text-xs font-mono text-[#52525B] dark:text-[#A1A1AA] max-w-[220px] leading-relaxed">
                    Sorry, I haven&apos;t provided the image yet
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Certificate Details Column (Bottom on Mobile, Left on Desktop) */}
          <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3 sm:space-y-4">
              {/* Issuer & Category Icon */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-[#E11D2E]/10 border border-[#E11D2E]/25">
                  {getIssuerIcon(cert.category)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-[#52525B] dark:text-[#A1A1AA] truncate">
                    Issued by <span className="text-[#09090B] dark:text-white font-semibold">{cert.issuer}</span>
                  </p>
                </div>
              </div>

              {/* Title */}
              <h4 className="font-display text-lg sm:text-2xl font-bold text-[#09090B] dark:text-white tracking-tight leading-snug">
                {cert.title}
              </h4>

              {/* Description */}
              {cert.description && (
                <div>
                  <span className="hidden sm:block text-[11px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#888891] mb-1">
                    Curriculum &amp; Scope
                  </span>
                  <p className="text-xs sm:text-sm text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed">
                    {cert.description}
                  </p>
                </div>
              )}
            </div>

            {/* Competencies & Action Footer */}
            <div className="pt-3 sm:pt-4 border-t border-[#E4E4E7] dark:border-[#242429] flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
              {cert.skills && cert.skills.length > 0 ? (
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#888891] block mb-1.5">
                    Competencies
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {cert.skills.map((skill) => (
                      <TechBadge key={skill} name={skill} size="sm" />
                    ))}
                  </div>
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center justify-end gap-2 shrink-0">
                {hasImage && (
                  <button
                    type="button"
                    onClick={() => onOpenPreview(cert)}
                    className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F4F4F5] dark:bg-[#1C1C20] hover:bg-[#E4E4E7] dark:hover:bg-[#25252B] text-[#09090B] dark:text-white border border-[#E4E4E7] dark:border-[#2D2D34] text-xs font-mono font-medium transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[#E11D2E]" />
                    <span>View</span>
                  </button>
                )}

                {cert.credentialUrl ? (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-[#E11D2E] hover:bg-[#E11D2E]/90 text-white text-xs font-mono font-semibold transition-all shadow-xs group"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F4F5] dark:bg-[#1A1A1D] text-[#52525B] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#2A2A2E] text-[11px] sm:text-xs font-mono font-medium">
                    <Award className="w-3.5 h-3.5 text-[#E11D2E]" />
                    <span>Official Institutional Honor</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Adaptive Dimming Overlay as Subsequent Cards Stack Above */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: dimOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#09090B]/[0.07] dark:bg-black/45"
        />
      </motion.article>
    </div>
  );
}

export default function CertificatesSection() {
  const certificates = portfolioData.certificates || [];
  const [previewCert, setPreviewCert] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const stackContainerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const [headerRef, isHeaderInView] = useInView({ threshold: 0.12, triggerOnce: false });

  const { scrollYProgress } = useScroll({
    target: stackContainerRef,
    offset: ['start 92px', 'end 70%'],
  });

  const handleOpenPreview = (cert) => {
    setPreviewCert(cert);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsModalOpen(true);
      });
    });
  };

  const handleClosePreview = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setPreviewCert(null);
    }, 200);
  };

  useEffect(() => {
    if (!previewCert) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClosePreview();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.__lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewCert]);

  return (
    <div className="pt-10 sm:pt-14 border-t border-[#E4E4E7] dark:border-[#2A2A2A]/70">
      {/* Section Header */}
      <div
        ref={headerRef}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-10 will-change-transform"
      >
        <div
          style={{
            opacity: isHeaderInView ? 1 : 0,
            transform: isHeaderInView ? 'translateY(0)' : 'translateY(24px)',
            transition: 'opacity 600ms cubic-bezier(0.16, 1, 0.3, 1), transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#09090B] dark:text-white tracking-tight flex items-center gap-2 flex-wrap">
            <span>Certifications &amp;</span>
            <span className="text-[#E11D2E]">Honors</span>
          </h3>
          <p className="text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] max-w-2xl leading-relaxed mt-1">
            A collection of certificates and honors that I have earned throughout my journey.
          </p>
        </div>

        <div
          style={{
            opacity: isHeaderInView ? 1 : 0,
            transform: isHeaderInView ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 600ms cubic-bezier(0.16, 1, 0.3, 1) 80ms, transform 600ms cubic-bezier(0.16, 1, 0.3, 1) 80ms',
          }}
          className="flex items-center gap-2 text-xs font-mono text-[#71717A] dark:text-[#A1A1AA]"
        >
          <span>{formatIndex(certificates.length)} CREDENTIALS</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#E11D2E]">Scroll to stack</span>
        </div>
      </div>

      {/* Scroll-Driven Stacking Cards Deck */}
      {certificates.length > 0 && (
        <div
          ref={stackContainerRef}
          className="relative flex flex-col gap-7 sm:gap-10 lg:gap-12 pb-8 sm:pb-12 lg:pb-16"
        >
          {certificates.map((cert, index) => {
            const total = certificates.length;
            const step = total > 1 ? 1 / total : 1;
            const start = index * step;
            const targetScale = total > 1 ? 1 - (total - 1 - index) * 0.024 : 1;

            return (
              <StackingCertificateCard
                key={cert.id}
                cert={cert}
                index={index}
                total={total}
                progress={scrollYProgress}
                range={[start, 1]}
                targetScale={targetScale}
                shouldReduceMotion={Boolean(shouldReduceMotion)}
                onOpenPreview={handleOpenPreview}
              />
            );
          })}
        </div>
      )}

      {/* Lightbox Preview Modal (Full resolution theater mode) */}
      {previewCert &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            data-lenis-prevent
            aria-label={`${previewCert.title} full preview`}
            className={`fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/85 transition-opacity duration-200 ease-out ${
              isModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            onClick={handleClosePreview}
          >
            <div
              data-lenis-prevent
              className={`w-full max-w-4xl rounded-2xl bg-[#0F0F12] border border-[#2D2D35] overflow-hidden shadow-2xl shadow-black/80 flex flex-col max-h-[92vh] transition-all duration-200 transform ${
                isModalOpen
                  ? 'opacity-100 scale-100 translate-y-0'
                  : 'opacity-0 scale-95 translate-y-3'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Bar */}
              <div className="px-5 py-3.5 bg-[#141418] border-b border-[#24242A] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 truncate">
                  <div className="w-7 h-7 rounded-md bg-[#E11D2E]/20 text-[#E11D2E] border border-[#E11D2E]/30 flex items-center justify-center shrink-0">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <h4 className="text-sm font-semibold text-white truncate leading-tight">
                      {previewCert.title}
                    </h4>
                    <p className="text-[11px] font-mono text-[#A1A1AA] truncate">
                      {previewCert.issuer} · {previewCert.issueDate}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClosePreview}
                  className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                  aria-label="Close certificate preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Image Body */}
              <div className="p-3 sm:p-5 flex items-center justify-center bg-[#09090B] overflow-auto flex-1 min-h-[300px]">
                {previewCert.image ? (
                  <img
                    src={optimizeCloudinaryUrl(previewCert.image)}
                    alt={previewCert.title}
                    className="max-h-[65vh] w-auto object-contain rounded-lg border border-[#26262B] shadow-lg"
                  />
                ) : (
                  <div className="p-12 text-center text-[#71717A] font-mono text-sm">
                    Sorry, I haven&apos;t provided the image yet
                  </div>
                )}
              </div>

              {/* Modal Bottom Bar */}
              <div className="px-5 py-3 bg-[#141418] border-t border-[#24242A] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                <div className="text-[#A1A1AA] truncate flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#E11D2E]" />
                  <span className="text-white font-medium">{previewCert.issuer}</span>
                </div>

                <div className="flex items-center gap-2">
                  {previewCert.image && (
                    <a
                      href={previewCert.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#E11D2E]" />
                      <span>Original</span>
                    </a>
                  )}

                  {previewCert.credentialUrl && (
                    <a
                      href={previewCert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E11D2E] hover:bg-[#E11D2E]/90 text-white font-semibold transition-colors shadow-xs"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleClosePreview}
                    className="px-3 py-1.5 rounded-lg text-[#A1A1AA] hover:text-white transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
