import {motion, useReducedMotion} from 'motion/react';
import {MessageCircle, Navigation, Phone} from 'lucide-react';
import {BUSINESS_INFO, buildWhatsAppUrl} from '../data/business';
import type {GooglePlaceDetails} from '../types/googlePlace';

interface FloatingContactControlsProps {
  place: GooglePlaceDetails | null;
}

export function FloatingContactControls({place}: FloatingContactControlsProps) {
  const prefersReducedMotion = useReducedMotion();
  const directionsUri = place?.links.directionsUri || BUSINESS_INFO.googleMapsListingUrl;

  return (
    <>
      {/* Animated Floating WhatsApp Button (Desktop & Mobile above sticky bar) */}
      <motion.a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with PureFlow on WhatsApp"
        initial={prefersReducedMotion ? false : {opacity: 0, scale: 0.85}}
        animate={{opacity: 1, scale: 1}}
        whileHover={prefersReducedMotion ? undefined : {scale: 1.05}}
        whileTap={prefersReducedMotion ? undefined : {scale: 0.96}}
        transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
        className="fixed z-30 bottom-[72px] right-4 md:bottom-6 md:right-6 inline-flex items-center gap-2.5 h-13 px-4 md:px-5 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-[#03190d] font-semibold text-sm shadow-[0_12px_28px_-6px_rgba(37,211,102,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061525]"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp PureFlow</span>
      </motion.a>

      {/* Mobile Sticky Bottom Contact Bar (compact h-14, well within 15% mobile viewport cap) */}
      <nav
        aria-label="Quick Contact Actions"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#061525]/96 backdrop-blur-md border-t border-white/12 grid grid-cols-3 divide-x divide-white/10"
      >
        <a
          href={BUSINESS_INFO.phoneHref}
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F5FAFF] active:bg-white/10 whitespace-nowrap"
        >
          <Phone className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
          <span>Call Now</span>
        </a>

        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#25D366] text-[#03190d] active:bg-[#1fb857] whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <a
          href={directionsUri}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F5FAFF] active:bg-white/10 whitespace-nowrap"
        >
          <Navigation className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
          <span>Directions</span>
        </a>
      </nav>
    </>
  );
}
