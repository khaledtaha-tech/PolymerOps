'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import {
  X,
  Play,
  Film,
  Hammer,
  ExternalLink,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  VolumeX,
  AlertCircle,
  BookOpen,
  Clock,
  Layers,
  Calculator,
  Activity,
  FlaskConical,
  SlidersHorizontal,
  Users,
  Wrench,
  Target,
  Server,
  Lock,
  ClipboardCheck,
  Briefcase,
} from 'lucide-react';
import {
  APPLICATIONS_DATA,
  type ApplicationItem,
} from '@/lib/apps-data';
import type { Locale } from '@/lib/i18n';

export type VideoModeTab = 'promo' | 'tutorial';

export interface PromoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  app: ApplicationItem | null;
  locale: Locale;
  allApps?: ApplicationItem[];
  initialTab?: VideoModeTab;
}

// Icon mapper matching applications catalog
const ICON_MAP: Record<string, React.ElementType> = {
  Layers,
  Calculator,
  Activity,
  FlaskConical,
  SlidersHorizontal,
  Users,
  Wrench,
  Target,
  Server,
  Lock,
  ClipboardCheck,
  Briefcase,
};

const SAMPLE_TEST_VIDEO_URL = 'https://www.w3schools.com/html/mov_bbb.mp4';

export function PromoVideoModal({
  isOpen,
  onClose,
  app,
  locale,
  allApps = APPLICATIONS_DATA,
  initialTab = 'promo',
}: PromoVideoModalProps) {
  const isRtl = locale === 'ar';
  const carouselStripRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  // Track active video type: 'promo' (short ~5s ad) vs 'tutorial' (long explanation video)
  const [videoMode, setVideoMode] = useState<VideoModeTab>(initialTab);
  // Track apps whose local tutorial MP4 isn't uploaded yet so we show a clean fallback card
  const [missingTutorials, setMissingTutorials] = useState<Record<string, boolean>>({});

  // 1. Initialize Horizontal Embla Slider for the video screens
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    direction: isRtl ? 'rtl' : 'ltr',
    duration: 25,
    skipSnaps: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);

  // Sync mode when modal opens or initialTab changes
  useEffect(() => {
    if (isOpen) {
      setVideoMode(initialTab);
    }
  }, [isOpen, initialTab]);

  // Pause all videos helper
  const pauseAllVideos = useCallback(() => {
    Object.values(videoRefs.current).forEach((vid) => {
      if (vid) {
        vid.pause();
      }
    });
  }, []);

  // Bulletproof Close Handler: pauses all videos immediately and invokes onClose
  const handleClose = useCallback(() => {
    pauseAllVideos();
    onClose();
  }, [pauseAllVideos, onClose]);

  // Sync selected index when Embla slides
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const newIdx = emblaApi.selectedScrollSnap();
    setSelectedIndex(newIdx);

    // Play active video and pause others
    Object.entries(videoRefs.current).forEach(([key, vid]) => {
      if (!vid) return;
      const expectedKey = `${newIdx}-${videoMode}`;
      if (key === expectedKey) {
        vid.currentTime = 0;
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [emblaApi, videoMode]);

  useEffect(() => {
    if (!emblaApi || !isOpen) return;
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect, isOpen]);

  // Pause other mode videos when switching between Promo and Tutorial
  useEffect(() => {
    if (!isOpen) return;
    Object.entries(videoRefs.current).forEach(([key, vid]) => {
      if (!vid) return;
      const expectedKey = `${selectedIndex}-${videoMode}`;
      if (key === expectedKey) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [videoMode, selectedIndex, isOpen]);

  // When modal opens with a specific app, slide directly to its screen
  useEffect(() => {
    if (isOpen && app?.id) {
      const initialIdx = allApps.findIndex((a) => a.id === app.id);
      if (initialIdx !== -1) {
        setSelectedIndex(initialIdx);
        if (emblaApi) {
          emblaApi.scrollTo(initialIdx, true);
        }
      }
    }
  }, [isOpen, app?.id, emblaApi, allApps]);

  // Current active app in the slider
  const activeApp = allApps[selectedIndex] || app || allApps[0];
  const totalApps = allApps.length;

  const nextApp = allApps[(selectedIndex + 1) % totalApps];
  const prevApp = allApps[(selectedIndex - 1 + totalApps) % totalApps];

  // Navigation handlers
  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollToApp = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  // Keyboard navigation: Escape to close, Left/Right arrow keys to slide
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        if (isRtl) {
          scrollPrev();
        } else {
          scrollNext();
        }
      } else if (e.key === 'ArrowLeft') {
        if (isRtl) {
          scrollNext();
        } else {
          scrollPrev();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose, isRtl, scrollNext, scrollPrev]);

  // Lock body scroll when modal is active
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // Scroll active thumbnail into view in the bottom slider strip
  useEffect(() => {
    if (carouselStripRef.current && activeApp?.id) {
      const activeEl = carouselStripRef.current.querySelector(
        `[data-app-id="${activeApp.id}"]`
      ) as HTMLElement | null;
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }
  }, [activeApp?.id]);

  if (!isOpen || !activeApp) {
    return null;
  }

  const IconComponent = ICON_MAP[activeApp.iconName] || Layers;
  const title = isRtl ? activeApp.title_ar : activeApp.title_en;
  const description = isRtl ? activeApp.description_ar : activeApp.description_en;
  const category = isRtl ? activeApp.category_ar : activeApp.category_en;
  const features = isRtl ? activeApp.features_ar : activeApp.features_en;

  const domain = (() => {
    try {
      return new URL(activeApp.url).hostname;
    } catch {
      return activeApp.url;
    }
  })();

  const isPromo = videoMode === 'promo';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-modal-title"
      onClick={handleClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 cursor-pointer"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Centering wrapper (clicking anywhere outside the card calls handleClose) */}
      <div
        onClick={handleClose}
        className="flex min-h-full items-center justify-center p-2 sm:p-4 md:p-6"
      >
        {/* Main Modal Dialog Box: stopPropagation prevents clicks inside the card from closing */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-700/80 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white shadow-2xl shadow-black/90 animate-in zoom-in-95 duration-200 my-auto cursor-default"
        >
          {/* Modal Header with App Info & Slider Counter */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-4 py-3 sm:px-6 sm:py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              {/* App Icon */}
              <div className="flex size-10 sm:size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-slate-800 text-white shadow-md shadow-sky-600/20 border border-sky-500/30">
                <IconComponent className="size-5 text-sky-200" />
              </div>

              {/* Title & Metadata */}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    id="promo-modal-title"
                    className="text-sm sm:text-base font-bold text-white truncate"
                  >
                    {title}
                  </h2>

                  {/* Under Development Badge in Warning Amber */}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] sm:text-xs font-bold text-amber-300 border border-amber-400/50 shadow-sm">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex size-2 rounded-full bg-amber-400"></span>
                    </span>
                    <Hammer className="size-3 text-amber-300" />
                    <span>{isRtl ? 'تحت التطوير' : 'Under Development'}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <span className="font-mono text-sky-400 direction-ltr text-start">
                    {domain}
                  </span>
                  <span>•</span>
                  <span className="text-slate-400">{category}</span>
                </div>
              </div>
            </div>

            {/* Right Header Controls: Slide Counter & Close Button */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Slider Counter Pill */}
              <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-800/90 border border-slate-700 px-3 py-1 text-xs font-semibold text-sky-300">
                <Film className="size-3.5 text-sky-400" />
                <span>
                  {isRtl
                    ? `شاشة ${selectedIndex + 1} من ${totalApps}`
                    : `Screen ${selectedIndex + 1} of ${totalApps}`}
                </span>
              </div>

              {/* Close Button ("X") */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClose();
                }}
                aria-label={isRtl ? 'إغلاق النافذة' : 'Close modal'}
                className="flex size-9 sm:size-10 items-center justify-center rounded-full bg-slate-800 text-slate-300 transition-colors hover:bg-rose-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer z-30"
              >
                <X className="size-5 pointer-events-none" />
              </button>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════════════ */}
          {/* VIDEO TYPE SWITCHER: 1. SHORT PROMO AD (5s) vs 2. FULL TUTORIAL */}
          {/* ════════════════════════════════════════════════════════════════════ */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/75 px-4 py-2.5 sm:px-6">
            <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:inline-flex">
              {/* Tab 1: Promotional Short Video */}
              <button
                type="button"
                onClick={() => setVideoMode('promo')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 ${
                  isPromo
                    ? 'bg-gradient-to-r from-sky-600 to-sky-700 text-white shadow-md shadow-sky-600/30 border border-sky-400/50'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60'
                }`}
              >
                <Play className={`size-3.5 ${isPromo ? 'fill-white text-white' : 'text-sky-400'}`} />
                <span>{isRtl ? '1. برومو إعلاني' : '1. Promo Video'}</span>
                <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-mono">
                  5s
                </span>
              </button>

              {/* Tab 2: Detailed Explanation / Tutorial Video */}
              <button
                type="button"
                onClick={() => setVideoMode('tutorial')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 ${
                  !isPromo
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/30 border border-amber-300'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60'
                }`}
              >
                <BookOpen className={`size-3.5 ${!isPromo ? 'text-slate-950' : 'text-amber-400'}`} />
                <span>{isRtl ? '2. فيديو الشرح التفصيلي' : '2. Full Tutorial'}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-mono ${
                    !isPromo ? 'bg-slate-950/20 text-slate-950' : 'bg-black/40 text-amber-300'
                  }`}
                >
                  {activeApp.tutorialDuration || (isRtl ? 'شرح' : 'Guide')}
                </span>
              </button>
            </div>

            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <Clock className="size-3.5 text-slate-500" />
              <span>
                {isPromo
                  ? isRtl
                    ? 'مقطع تعريفي سريع (ثوانٍ)'
                    : 'Quick promotional overview (seconds)'
                  : isRtl
                    ? 'شرح عملي مفصل لجميع الشاشات والخطوات'
                    : 'In-depth operational walkthrough & guide'}
              </span>
            </span>
          </div>

          {/* Video Slider Section */}
          <div className="p-3 sm:p-5 space-y-4">
            {/* ════════════════════════════════════════════════════════════════════ */}
            {/* HORIZONTAL SLIDER IN SCREENS: TRUE HORIZONTAL EMBLA CAROUSEL */}
            {/* ════════════════════════════════════════════════════════════════════ */}
            <div className="relative group/player">
              {/* Embla Viewport */}
              <div
                className="overflow-hidden rounded-xl sm:rounded-2xl border border-slate-800 bg-black shadow-2xl shadow-black/90 cursor-grab active:cursor-grabbing"
                ref={emblaRef}
              >
                <div className="flex">
                  {allApps.map((item, idx) => {
                    const isCurrent = idx === selectedIndex;
                    const tutorialMissing = !!missingTutorials[item.id];
                    const tutorialSrc =
                      item.tutorialVideoUrl || `/videos/tutorials/${item.id}.mp4`;

                    return (
                      <div
                        key={item.id}
                        className="min-w-0 flex-[0_0_100%] relative aspect-video bg-black flex items-center justify-center select-none"
                      >
                        {isPromo ? (
                          /* MODE 1: SHORT 5-SEC PROMO VIDEO */
                          <video
                            ref={(el) => {
                              videoRefs.current[`${idx}-promo`] = el;
                            }}
                            controls
                            muted
                            playsInline
                            preload={isCurrent ? 'auto' : 'metadata'}
                            poster={item.image}
                            className="h-full w-full object-contain bg-black"
                          >
                            <source src={`/videos/${item.id}.mp4`} type="video/mp4" />
                            <source src={SAMPLE_TEST_VIDEO_URL} type="video/mp4" />
                          </video>
                        ) : item.tutorialEmbedUrl ? (
                          /* MODE 2A: EMBEDDED FULL TUTORIAL (YouTube / Vimeo / Drive) */
                          <iframe
                            src={isCurrent ? item.tutorialEmbedUrl : undefined}
                            title={isRtl ? item.title_ar : item.title_en}
                            className="h-full w-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : !tutorialMissing ? (
                          /* MODE 2B: LOCAL OR DIRECT MP4 TUTORIAL VIDEO */
                          <video
                            ref={(el) => {
                              videoRefs.current[`${idx}-tutorial`] = el;
                            }}
                            controls
                            playsInline
                            preload="metadata"
                            poster={item.image}
                            onError={() =>
                              setMissingTutorials((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="h-full w-full object-contain bg-black"
                          >
                            <source src={tutorialSrc} type="video/mp4" />
                          </video>
                        ) : (
                          /* MODE 2C: CLEAN PLACEHOLDER UNTIL TUTORIAL VIDEO IS UPLOADED/LINKED */
                          <div className="relative h-full w-full overflow-hidden flex items-center justify-center">
                            <img
                              src={item.image}
                              alt={isRtl ? item.title_ar : item.title_en}
                              className="h-full w-full object-cover opacity-25 blur-[2px]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/70 flex flex-col items-center justify-center p-6 text-center">
                              <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 mb-3 shadow-lg">
                                <BookOpen className="size-7" />
                              </div>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-[11px] font-bold text-amber-300 mb-2">
                                <Clock className="size-3" />
                                <span>
                                  {item.tutorialDuration
                                    ? isRtl
                                      ? `فيديو شرح كامل (${item.tutorialDuration} دقيقة)`
                                      : `Full Tutorial (${item.tutorialDuration})`
                                    : isRtl
                                      ? 'فيديو الشرح التفصيلي'
                                      : 'Full Explanation Video'}
                                </span>
                              </span>
                              <h4 className="text-sm sm:text-base font-bold text-white max-w-md">
                                {isRtl
                                  ? 'سيتم إضافة فيديو الشرح التفصيلي لهذا التطبيق قريباً'
                                  : 'Detailed explanation video for this application is coming soon'}
                              </h4>
                              <p className="mt-1.5 text-xs text-slate-300 max-w-md">
                                {isRtl
                                  ? 'يمكنك الآن مشاهدة البرومو الإعلاني السريع (5 ثوانٍ) أو تشغيل التطبيق مباشرة.'
                                  : 'In the meantime, you can watch the 5-sec promo preview or launch the live application.'}
                              </p>
                              <button
                                type="button"
                                onClick={() => setVideoMode('promo')}
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2 text-xs font-bold text-white shadow-md transition-colors cursor-pointer"
                              >
                                <Play className="size-3.5 fill-white" />
                                <span>
                                  {isRtl ? 'مشاهدة البرومو (5 ثوانٍ)' : 'Watch 5s Promo Video'}
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Floating Slider Arrow: PREVIOUS SCREEN (Start side) */}
              <button
                type="button"
                onClick={scrollPrev}
                aria-label={
                  isRtl
                    ? `الشاشة التالية: ${nextApp.title_ar}`
                    : `Previous Screen: ${prevApp.title_en}`
                }
                title={
                  isRtl
                    ? `الانتقال إلى: ${nextApp.title_ar}`
                    : `Go to: ${prevApp.title_en}`
                }
                className="absolute start-2 sm:start-4 top-1/2 -translate-y-1/2 z-20 flex size-10 sm:size-12 items-center justify-center rounded-full bg-slate-950/80 hover:bg-sky-600 text-white backdrop-blur-md border border-white/20 shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95 group-hover/player:opacity-100 opacity-90 focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                <ChevronLeft className="size-6 text-white rtl:rotate-180" />
              </button>

              {/* Floating Slider Arrow: NEXT SCREEN (End side) */}
              <button
                type="button"
                onClick={scrollNext}
                aria-label={
                  isRtl
                    ? `الشاشة السابقة: ${prevApp.title_ar}`
                    : `Next Screen: ${nextApp.title_en}`
                }
                title={
                  isRtl
                    ? `الانتقال إلى: ${prevApp.title_ar}`
                    : `Go to: ${nextApp.title_en}`
                }
                className="absolute end-2 sm:end-4 top-1/2 -translate-y-1/2 z-20 flex size-10 sm:size-12 items-center justify-center rounded-full bg-slate-950/80 hover:bg-sky-600 text-white backdrop-blur-md border border-white/20 shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95 group-hover/player:opacity-100 opacity-90 focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                <ChevronRight className="size-6 text-white rtl:rotate-180" />
              </button>

              {/* Top Corner Overlay Badges */}
              <div className="absolute top-3 start-3 pointer-events-none z-10 flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/80 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-sky-300 border border-sky-500/30 shadow-md">
                  <Film className="size-3 text-sky-400" />
                  <span>
                    {isRtl
                      ? `شاشة ${selectedIndex + 1} / ${totalApps}`
                      : `Screen ${selectedIndex + 1} / ${totalApps}`}
                  </span>
                </span>
              </div>

              <div className="absolute top-3 end-3 pointer-events-none z-10 flex items-center gap-1.5">
                {isPromo ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/80 backdrop-blur-md px-2 py-1 text-[10px] font-semibold text-amber-300 border border-amber-500/30 shadow-sm">
                    <VolumeX className="size-3 text-amber-400" />
                    <span>{isRtl ? 'برومو إعلاني (5 ثوانٍ)' : '5-Sec Promo Ad'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/80 backdrop-blur-md px-2 py-1 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30 shadow-sm">
                    <BookOpen className="size-3 text-emerald-400" />
                    <span>
                      {isRtl
                        ? `فيديو شرح تفصيلي${activeApp.tutorialDuration ? ` (${activeApp.tutorialDuration})` : ''}`
                        : `Full Tutorial${activeApp.tutorialDuration ? ` (${activeApp.tutorialDuration})` : ''}`}
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* 12-Screen Pagination Dots Indicator */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {allApps.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => scrollToApp(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === selectedIndex
                      ? 'w-7 bg-sky-400 shadow-md shadow-sky-500/50'
                      : 'w-2 bg-slate-700 hover:bg-slate-500'
                  }`}
                  aria-label={`Go to screen ${idx + 1}`}
                />
              ))}
            </div>

            {/* ════════════════════════════════════════════════════════════════════ */}
            {/* HORIZONTAL CAROUSEL STRIP: SLIDE OR CLICK ANY OF THE 12 APPS */}
            {/* ════════════════════════════════════════════════════════════════════ */}
            <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Film className="size-3.5 text-sky-400" />
                  <span>
                    {isRtl
                      ? 'شريط السلايدر الأفقي للشاشات (اسحب أو اضغط للتنقل):'
                      : 'Horizontal Screens Slider (Swipe or click to navigate):'}
                  </span>
                </span>

                {/* Quick Prev / Next Buttons for the Carousel Strip */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={scrollPrev}
                    className="flex size-6 items-center justify-center rounded-md bg-slate-800 text-slate-300 hover:bg-sky-600 hover:text-white transition-colors"
                    aria-label="Previous screen"
                  >
                    <ChevronLeft className="size-3.5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollNext}
                    className="flex size-6 items-center justify-center rounded-md bg-slate-800 text-slate-300 hover:bg-sky-600 hover:text-white transition-colors"
                    aria-label="Next screen"
                  >
                    <ChevronRight className="size-3.5 rtl:rotate-180" />
                  </button>
                </div>
              </div>

              {/* Scrollable Track with All 12 Applications */}
              <div
                ref={carouselStripRef}
                className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-700"
              >
                {allApps.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  const ItemIcon = ICON_MAP[item.iconName] || Layers;
                  const itemTitle = isRtl ? item.title_ar : item.title_en;

                  return (
                    <button
                      key={item.id}
                      data-app-id={item.id}
                      type="button"
                      onClick={() => scrollToApp(idx)}
                      className={`flex items-center gap-2 shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                        isSelected
                          ? 'bg-gradient-to-r from-sky-600 to-sky-700 text-white shadow-lg shadow-sky-600/30 border border-sky-400 ring-2 ring-sky-400/40 scale-[1.02]'
                          : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                      }`}
                    >
                      <span
                        className={`flex size-5 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-800 text-sky-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <ItemIcon className="size-3.5 shrink-0" />
                      <span className="truncate max-w-[150px]">{itemTitle}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-mono ${
                          isSelected
                            ? 'bg-black/30 text-sky-200'
                            : 'bg-black/40 text-slate-400'
                        }`}
                      >
                        {isPromo ? '5s' : item.tutorialDuration || (isRtl ? 'شرح' : 'Guide')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Application Info & Highlights */}
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-sky-200">
                  {title}
                </h3>
                <span className="text-[11px] font-medium text-amber-400/90 flex items-center gap-1">
                  <AlertCircle className="size-3" />
                  <span>
                    {isPromo
                      ? isRtl
                        ? 'فيديو برومو إعلاني سريع لاستعراض واجهة التطبيق'
                        : 'Short promotional video previewing the application UI'
                      : isRtl
                        ? 'فيديو شرح تفصيلي لطريقة الاستخدام والإعدادات'
                        : 'Detailed tutorial explaining workflows & configuration'}
                  </span>
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {description}
              </p>

              {/* 3 Key Bullet Features */}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {features.slice(0, 3).map((feat, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-xs text-slate-300"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0 text-sky-400" />
                    <span className="truncate">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Action Footer with Next / Prev buttons and Direct App Launch */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800 bg-slate-950 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
              {/* Prev Screen Button */}
              <button
                type="button"
                onClick={scrollPrev}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-bold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
              >
                <ChevronLeft className="size-4 rtl:rotate-180" />
                <span>{isRtl ? 'الشاشة السابقة' : 'Previous Screen'}</span>
              </button>

              {/* Next Screen Button */}
              <button
                type="button"
                onClick={scrollNext}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-bold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
              >
                <span>{isRtl ? 'الشاشة التالية' : 'Next Screen'}</span>
                <ChevronRight className="size-4 rtl:rotate-180" />
              </button>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Close Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClose();
                }}
                className="flex-1 sm:flex-none rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white cursor-pointer"
              >
                {isRtl ? 'إغلاق' : 'Close'}
              </button>

              {/* Primary Launch App CTA for the current active app */}
              <a
                href={activeApp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 via-sky-700 to-sky-800 px-5 py-2 text-xs font-bold text-white shadow-md shadow-sky-600/30 transition-all hover:from-sky-500 hover:to-sky-700 hover:shadow-sky-500/20 active:scale-[0.98]"
              >
                <span>
                  {isRtl
                    ? `تشغيل ${activeApp.name}`
                    : `Launch ${activeApp.name}`}
                </span>
                <ExternalLink className="size-3.5 ms-1" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
