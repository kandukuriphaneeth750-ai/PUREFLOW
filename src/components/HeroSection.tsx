import {useRef} from 'react';
import {motion, useReducedMotion, useScroll, useTransform} from 'motion/react';
import {ArrowDown, ArrowRight, Clock, MapPin, MessageCircle, Phone} from 'lucide-react';
import {BUSINESS_INFO, HERO_IMAGE, buildWhatsAppUrl} from '../data/business';
import {BrandMark} from './BrandMark';
import {SafeImage} from './SafeImage';

const DROPLETS = [
  {left: '12%', dur: '8.5s', delay: '0s', size: 'h-8 w-[1.5px]'},
  {left: '28%', dur: '10.2s', delay: '2.1s', size: 'h-6 w-[1.5px]'},
  {left: '48%', dur: '7.8s', delay: '1.2s', size: 'h-10 w-[2px]'},
  {left: '67%', dur: '9.4s', delay: '3.4s', size: 'h-7 w-[1.5px]'},
  {left: '84%', dur: '8.9s', delay: '0.7s', size: 'h-9 w-[2px]'},
  {left: '93%', dur: '11s', delay: '2.8s', size: 'h-6 w-[1.5px]'},
];

export function HeroSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const {scrollYProgress} = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative min-h-[100svh] flex flex-col justify-between bg-[#061525] text-[#F5FAFF] overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24"
    >
      {/* Background visual with subtle parallax (static fallback on reduced motion) */}
      <motion.div
        style={prefersReducedMotion ? undefined : {y: bgY, scale: bgScale}}
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        <SafeImage
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover object-center opacity-75"
        />
        {/* Measured multi-stop scrim guaranteeing crisp text contrast across viewport */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#061525]/88 via-[#061525]/62 to-[#061525]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061525]/92 via-[#061525]/55 to-transparent" />
      </motion.div>

      {/* Subtle compositor-only water droplets & ripple rings (desktop & capable mobile, respects reduced-motion) */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden="true">
        {DROPLETS.map((d, idx) => (
          <span
            key={idx}
            style={
              {
                left: d.left,
                '--dur': d.dur,
                '--delay': d.delay,
              } as React.CSSProperties
            }
            className={`pf-droplet hidden sm:block absolute top-0 rounded-full bg-gradient-to-b from-transparent via-[#00D4E8]/55 to-[#F5FAFF]/75 ${d.size}`}
          />
        ))}

        {/* Ambient water ripple rings on the right side */}
        <div className="hidden lg:block absolute right-[10%] top-[36%] w-72 h-72">
          <span className="pf-ripple absolute inset-0 rounded-full border border-[#00D4E8]/25" />
          <span
            style={{animationDelay: '2.8s'}}
            className="pf-ripple absolute inset-0 rounded-full border border-[#0077FF]/25"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-center py-8 md:py-12">
        <div className="max-w-3xl">
          {/* Animated Brand Mark + 24/7 Availability Readout (clean unboxed metadata — no pills or pulsing dots) */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 14}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-7 text-sm text-[#F5FAFF]/80"
          >
            <BrandMark size="sm" animated={!prefersReducedMotion} />
            <span className="hidden sm:inline text-white/25" aria-hidden="true">
              /
            </span>
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#00D4E8]">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              24/7 Service &amp; Emergency Enquiries
            </span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#F5FAFF]/75">
              <MapPin className="w-3.5 h-3.5 text-[#00D4E8] shrink-0" aria-hidden="true" />
              Hyderabad, Telangana
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={prefersReducedMotion ? false : {opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="font-display font-bold tracking-tight text-balance text-white leading-[1.08]"
            style={{fontSize: 'clamp(2.35rem, 5.2vw, 4.35rem)'}}
          >
            Powerful Cleaning.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5FAFF] via-[#00D4E8] to-[#0077FF]">
              Exceptional Results.
            </span>
          </motion.h1>

          {/* Supporting Headline */}
          <motion.p
            initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1]}}
            className="mt-5 font-display text-lg sm:text-xl md:text-2xl font-medium text-[#F5FAFF]/92 max-w-2xl text-balance"
          >
            Professional Drain Cleaning &amp; Pressure Washing Services in Hyderabad.
          </motion.p>

          {/* Description */}
          <motion.p
            initial={prefersReducedMotion ? false : {opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1]}}
            className="mt-4 text-base sm:text-lg text-[#F5FAFF]/75 leading-relaxed max-w-xl"
          >
            From blocked drains to stubborn surface stains, PureFlow helps restore cleanliness and
            water flow. Contact our team anytime, day or night.
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.65, delay: 0.32, ease: [0.16, 1, 0.3, 1]}}
            className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5"
          >
            <motion.a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={prefersReducedMotion ? undefined : {y: -2}}
              whileTap={prefersReducedMotion ? undefined : {scale: 0.98}}
              className="pf-cta-sheen relative overflow-hidden inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#03190d] font-semibold text-base whitespace-nowrap shadow-[0_0_0_1px_rgba(37,211,102,0.45),0_12px_30px_-8px_rgba(37,211,102,0.4)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061525]"
            >
              <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              Get a Quote on WhatsApp
            </motion.a>

            <motion.a
              href="#services"
              whileHover={prefersReducedMotion ? undefined : {y: -2}}
              whileTap={prefersReducedMotion ? undefined : {scale: 0.98}}
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-sm text-[#F5FAFF] font-semibold text-base whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4E8]"
            >
              Explore Our Services
              <ArrowRight className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
            </motion.a>
          </motion.div>

          {/* Direct 24/7 Phone Strip */}
          <motion.div
            initial={prefersReducedMotion ? false : {opacity: 0}}
            animate={{opacity: 1}}
            transition={{duration: 0.65, delay: 0.44}}
            className="mt-10 pt-7 border-t border-white/12 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#F5FAFF]/75"
          >
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center gap-2.5 hover:text-[#00D4E8] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#00D4E8]" aria-hidden="true" />
              <span className="font-mono-tabular font-medium text-[#F5FAFF]">
                {BUSINESS_INFO.phoneDisplay}
              </span>
            </a>
            <span className="text-white/25 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span>Residential &amp; Commercial Enquiries</span>
            <span className="text-white/25 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span>Direct WhatsApp Quotation</span>
          </motion.div>
        </div>
      </div>

      {/* Scroll-Down Cue */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <a
          href="#services"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#F5FAFF]/65 hover:text-[#00D4E8] transition-colors"
        >
          <motion.span
            animate={prefersReducedMotion ? undefined : {y: [0, 4, 0]}}
            transition={{duration: 2, repeat: Infinity, ease: 'easeInOut'}}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-white/15"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#00D4E8]" aria-hidden="true" />
          </motion.span>
          Scroll to explore
        </a>
      </div>

      {/* Water-inspired wave divider into Ice White canvas */}
      <div
        className="absolute bottom-0 inset-x-0 z-20 pointer-events-none leading-none translate-y-px"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-10 sm:h-14 md:h-[72px]"
        >
          <path
            d="M0 36C240 74 480 4 720 34C960 64 1200 12 1440 40V72H0V36Z"
            fill="#F5FAFF"
          />
        </svg>
      </div>
    </section>
  );
}
