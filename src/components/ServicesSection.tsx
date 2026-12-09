import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Car,
  Droplets,
  Gauge,
  Home,
  MessageCircle,
  Siren,
  Sparkles,
  Waves,
  Wrench,
} from 'lucide-react';
import {
  SERVICES,
  buildWhatsAppUrl,
  type PureFlowService,
  type ServiceCategory,
} from '../data/business';
import {SafeImage} from './SafeImage';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

const CATEGORY_TABS: Array<{id: ServiceCategory; label: string; count: number}> = [
  {id: 'all', label: 'All Services', count: SERVICES.length},
  {
    id: 'drain',
    label: 'Drain Cleaning',
    count: SERVICES.filter((s) => s.category === 'drain').length,
  },
  {
    id: 'pressure',
    label: 'Pressure Washing',
    count: SERVICES.filter((s) => s.category === 'pressure').length,
  },
  {
    id: 'emergency',
    label: '24/7 Emergency',
    count: SERVICES.filter((s) => s.category === 'emergency').length,
  },
];

function ServiceIcon({name}: {name: PureFlowService['iconName']}) {
  const iconClass = 'w-4 h-4 sm:w-5 sm:h-5 text-[#0077FF] shrink-0';
  switch (name) {
    case 'droplets':
      return <Droplets className={iconClass} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={iconClass} aria-hidden="true" />;
    case 'waves':
      return <Waves className={iconClass} aria-hidden="true" />;
    case 'gauge':
      return <Gauge className={iconClass} aria-hidden="true" />;
    case 'home':
      return <Home className={iconClass} aria-hidden="true" />;
    case 'building':
      return <Building2 className={iconClass} aria-hidden="true" />;
    case 'car':
      return <Car className={iconClass} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={iconClass} aria-hidden="true" />;
    case 'siren':
      return <Siren className={iconClass} aria-hidden="true" />;
  }
}

interface ServiceCardProps {
  service: PureFlowService;
  index: number;
  isActive: boolean;
}

function ServiceCard({service, index, isActive}: ServiceCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({rotateX: 0, rotateY: 0});

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({rotateX: -y * 4, rotateY: x * 4});
  };

  const handleMouseLeave = () => {
    setTilt({rotateX: 0, rotateY: 0});
  };

  return (
    <motion.article
      data-service-card="true"
      initial={prefersReducedMotion ? false : {opacity: 0, x: 32, scale: 0.97}}
      animate={{opacity: 1, x: 0, scale: 1}}
      exit={prefersReducedMotion ? undefined : {opacity: 0, x: -24, scale: 0.97}}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.045, 0.22),
        ease: [0.16, 1, 0.3, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group shrink-0 snap-start w-[82vw] max-w-[330px] sm:w-[340px] sm:max-w-none lg:w-[370px]"
    >
      <div
        style={
          prefersReducedMotion
            ? undefined
            : {
                transform: `perspective(960px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
        }
        className={`h-full flex flex-col rounded-2xl bg-white border overflow-hidden transition-all duration-300 ${
          isActive
            ? 'border-[#0077FF]/45 shadow-[0_18px_40px_-18px_rgba(0,119,255,0.28)]'
            : 'border-[#061525]/10 hover:border-[#0077FF]/30 shadow-[0_10px_28px_-18px_rgba(6,21,37,0.16)]'
        }`}
      >
        {/* Image frame with hover zoom */}
        <div className="relative overflow-hidden bg-[#061525] shrink-0 aspect-[16/10] w-full">
          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
            <SafeImage
              src={service.image}
              alt={service.imageAlt}
              fallbackTitle={service.title}
              className="w-full h-full object-cover pointer-events-none"
            />
          </div>
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#061525]/70 via-[#061525]/10 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-xs font-semibold text-[#F5FAFF]/95 tracking-wide">
              {service.number} · {service.categoryLabel}
            </span>
            {service.category === 'emergency' ? (
              <span className="text-[11px] font-semibold text-[#00D4E8]">24/7 Priority</span>
            ) : null}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg sm:text-[19px] font-bold text-[#061525] tracking-tight leading-snug">
                {service.title}
              </h3>
              <span className="p-2 rounded-lg bg-[#F5FAFF] border border-[#0077FF]/12 shrink-0">
                <ServiceIcon name={service.iconName} />
              </span>
            </div>

            <p className="mt-2.5 text-sm text-[#061525]/72 leading-relaxed line-clamp-3">
              {service.summary}
            </p>

            {/* Clean unboxed highlights */}
            <div className="mt-3.5 pt-3 border-t border-[#061525]/8 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#061525]/62">
              {service.highlights.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2">
                  {idx > 0 ? (
                    <span className="text-[#0077FF]/50" aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <a
              href={buildWhatsAppUrl(service.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#061525] hover:bg-[#0077FF] text-[#F5FAFF] text-sm font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF] focus-visible:ring-offset-2"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366] group-hover:text-white shrink-0 transition-colors" />
              Book Service
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ServicesSection() {
  const prefersReducedMotion = useReducedMotion();
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    dragged: false,
  });

  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [hasOverflow, setHasOverflow] = useState(true);

  const visibleServices = useMemo(
    () =>
      activeCategory === 'all'
        ? SERVICES
        : SERVICES.filter((service) => service.category === activeCategory),
    [activeCategory]
  );

  // Sync scroll state (arrows, progress bar, active card) accurately from real DOM geometry
  const syncScrollMetrics = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const overflow = maxScroll > 8;
    setHasOverflow(overflow);

    if (!overflow) {
      setScrollProgress(1);
      setCanScrollPrev(false);
      setCanScrollNext(false);
      setActiveCardIdx(0);
      return;
    }

    const currentLeft = rail.scrollLeft;
    const progress = Math.min(1, Math.max(0, currentLeft / maxScroll));
    setScrollProgress(progress);
    setCanScrollPrev(currentLeft > 6);
    setCanScrollNext(currentLeft < maxScroll - 6);

    const cards = Array.from(rail.querySelectorAll<HTMLElement>('[data-service-card="true"]'));
    if (cards.length === 0) return;

    // Pick the card closest to the left edge (or last card when scrolled all the way to the right)
    if (currentLeft >= maxScroll - 8) {
      setActiveCardIdx(cards.length - 1);
      return;
    }

    let closestIdx = 0;
    let closestDist = Number.POSITIVE_INFINITY;
    const railLeft = rail.getBoundingClientRect().left;
    cards.forEach((card, idx) => {
      const dist = Math.abs(card.getBoundingClientRect().left - railLeft);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });
    setActiveCardIdx(closestIdx);
  }, []);

  // Reset horizontal rail smoothly to start whenever the category tab changes
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollTo({left: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth'});
    setActiveCardIdx(0);
    setScrollProgress(0);
    const raf = window.requestAnimationFrame(() => syncScrollMetrics());
    const timer = window.setTimeout(() => syncScrollMetrics(), 160);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [activeCategory, prefersReducedMotion, syncScrollMetrics]);

  // Keep metrics synced on resize
  useEffect(() => {
    syncScrollMetrics();
    const rail = railRef.current;
    if (!rail) return;

    const onResize = () => syncScrollMetrics();
    window.addEventListener('resize', onResize, {passive: true});

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => syncScrollMetrics());
      observer.observe(rail);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
  }, [visibleServices.length, syncScrollMetrics]);

  // Step sideways by exactly one card width (never skips or jumps page vertically)
  const scrollByCard = useCallback(
    (direction: -1 | 1) => {
      const rail = railRef.current;
      if (!rail) return;
      const firstCard = rail.querySelector<HTMLElement>('[data-service-card="true"]');
      const step = firstCard ? firstCard.offsetWidth + 24 : 380;
      rail.scrollBy({
        left: direction * step,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion]
  );

  // Jump directly to a specific card in the current filtered row
  const scrollToCard = useCallback(
    (idx: number) => {
      const rail = railRef.current;
      if (!rail) return;
      const cards = rail.querySelectorAll<HTMLElement>('[data-service-card="true"]');
      const target = cards[idx];
      if (!target) return;
      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
      const relativeOffset =
        target.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
      const targetLeft = Math.min(maxScroll, Math.max(0, relativeOffset));
      rail.scrollTo({
        left: targetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion]
  );

  // Clean mouse click-and-drag horizontal scrolling (never blocks clicking links or buttons)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button')) return;
    const rail = railRef.current;
    if (!rail) return;

    dragRef.current = {
      isDown: true,
      startX: e.clientX,
      startScrollLeft: rail.scrollLeft,
      dragged: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const rail = railRef.current;
    if (!drag.isDown || !rail) return;

    const deltaX = drag.startX - e.clientX;
    if (Math.abs(deltaX) > 6) {
      drag.dragged = true;
    }
    if (!drag.dragged) return;
    rail.scrollLeft = drag.startScrollLeft + deltaX * 1.15;
  };

  const handleMouseUpOrLeave = () => {
    dragRef.current.isDown = false;
    window.setTimeout(() => {
      dragRef.current.dragged = false;
    }, 0);
  };

  const activeService = visibleServices[Math.min(activeCardIdx, visibleServices.length - 1)] || visibleServices[0];

  return (
    <section
      id="services"
      className="relative bg-[#F5FAFF] text-[#061525] py-20 md:py-28 overflow-x-clip"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Category Filter Bar + Sideways Arrow Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8 mb-10">
          <div className="max-w-2xl">
            <ScrollRevealCopy>
              <p className="text-sm font-semibold text-[#0077FF] tracking-tight">
                Drain Cleaning &amp; Pressure Washing in Hyderabad
              </p>
            </ScrollRevealCopy>
            <ScrollRevealHeading
              text="Specialized Cleaning Services Built for Clear Flow and Spotless Surfaces"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] leading-[1.15] text-balance"
            />
            <ScrollRevealCopy delay={0.1}>
              <p className="mt-3 text-base text-[#061525]/72 leading-relaxed">
                Choose a category or scroll sideways to explore every service side by side, then
                message our Hyderabad team directly on WhatsApp.
              </p>
            </ScrollRevealCopy>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            {/* Functional Animated Category Filter Bar */}
            <div
              role="tablist"
              aria-label="Filter cleaning services by category"
              className="flex items-center gap-1 p-1.5 rounded-xl bg-[#061525]/[0.06] border border-[#061525]/10 overflow-x-auto max-w-full pf-no-scrollbar"
            >
              {CATEGORY_TABS.map((tab) => {
                const isSelected = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`relative min-h-[40px] px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF] ${
                      isSelected ? 'text-[#F5FAFF]' : 'text-[#061525]/72 hover:text-[#061525]'
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="services-active-category-tab"
                        transition={
                          prefersReducedMotion
                            ? {duration: 0}
                            : {type: 'spring', stiffness: 420, damping: 32}
                        }
                        className="absolute inset-0 rounded-lg bg-[#061525] shadow-sm"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{tab.label}</span>
                      <span
                        className={`font-mono-tabular text-[11px] ${
                          isSelected ? 'text-[#00D4E8]' : 'text-[#061525]/45'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Desktop Sideways Prev / Next Controls */}
            {hasOverflow ? (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollByCard(-1)}
                  disabled={!canScrollPrev}
                  aria-label="Scroll services left"
                  className="w-10 h-10 rounded-xl border border-[#061525]/15 bg-white hover:border-[#0077FF] hover:text-[#0077FF] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[#061525] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCard(1)}
                  disabled={!canScrollNext}
                  aria-label="Scroll services right"
                  className="w-10 h-10 rounded-xl border border-[#061525]/15 bg-white hover:border-[#0077FF] hover:text-[#0077FF] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[#061525] transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Single-Row Side-by-Side Animated Horizontal Rail */}
        <div className="relative">
          {/* Subtle edge fade hints showing scrollable cards on left/right */}
          <div
            className={`hidden md:block pointer-events-none absolute inset-y-0 left-0 w-12 z-10 bg-gradient-to-r from-[#F5FAFF] to-transparent transition-opacity duration-300 ${
              canScrollPrev ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          />
          <div
            className={`hidden md:block pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-[#F5FAFF] to-transparent transition-opacity duration-300 ${
              canScrollNext ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          />

          <div
            ref={railRef}
            role="tabpanel"
            aria-label="PureFlow cleaning services horizontal list"
            onScroll={syncScrollMetrics}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className="pf-no-scrollbar overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 cursor-grab active:cursor-grabbing"
          >
            <div className="flex flex-nowrap items-stretch gap-4 sm:gap-5 lg:gap-6 w-max pr-4 sm:pr-10">
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleServices.map((service, index) => (
                  <ServiceCard
                    key={`${activeCategory}-${service.id}`}
                    service={service}
                    index={index}
                    isActive={index === activeCardIdx}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Live Progress Track + Clickable Card Dots + Mobile Prev/Next Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <span className="font-mono-tabular text-xs font-semibold text-[#061525] whitespace-nowrap">
              {String(Math.min(activeCardIdx + 1, visibleServices.length)).padStart(2, '0')} /{' '}
              {String(visibleServices.length).padStart(2, '0')}
            </span>

            {/* Animated Aqua-to-Blue Horizontal Progress Bar */}
            <div className="relative h-1.5 flex-1 rounded-full bg-[#061525]/10 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#00D4E8] to-[#0077FF] transition-[width] duration-200 ease-out"
                style={{
                  width: `${
                    hasOverflow
                      ? Math.max(
                          Math.round(100 / Math.max(1, visibleServices.length)),
                          Math.round(scrollProgress * 100)
                        )
                      : 100
                  }%`,
                }}
              />
            </div>

            {activeService ? (
              <span className="text-xs font-medium text-[#0077FF] whitespace-nowrap hidden md:inline">
                {activeService.categoryLabel}
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            {/* Clickable Service Dots */}
            {visibleServices.length > 1 ? (
              <div className="flex items-center gap-1.5" role="group" aria-label="Jump to service">
                {visibleServices.map((svc, idx) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => scrollToCard(idx)}
                    aria-label={`View ${svc.title}`}
                    aria-current={idx === activeCardIdx ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === activeCardIdx
                        ? 'w-6 bg-[#0077FF]'
                        : 'w-2 bg-[#061525]/20 hover:bg-[#061525]/45'
                    }`}
                  />
                ))}
              </div>
            ) : null}

            {/* Mobile Prev / Next Controls */}
            {hasOverflow ? (
              <div className="flex sm:hidden items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollByCard(-1)}
                  disabled={!canScrollPrev}
                  aria-label="Scroll services left"
                  className="w-9 h-9 rounded-lg border border-[#061525]/15 bg-white disabled:opacity-35 flex items-center justify-center text-[#061525]"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCard(1)}
                  disabled={!canScrollNext}
                  aria-label="Scroll services right"
                  className="w-9 h-9 rounded-lg border border-[#061525]/15 bg-white disabled:opacity-35 flex items-center justify-center text-[#061525]"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
