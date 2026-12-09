import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Clock, ExternalLink, MapPin, MessageCircle, Phone, X} from 'lucide-react';
import {BUSINESS_INFO, SERVICES, buildWhatsAppUrl} from '../data/business';
import type {GooglePlaceDetails} from '../types/googlePlace';
import {BrandMark} from './BrandMark';

interface FooterProps {
  place: GooglePlaceDetails | null;
}

export function Footer({place}: FooterProps) {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const directionsUri = place?.links.directionsUri || BUSINESS_INFO.googleMapsListingUrl;

  useEffect(() => {
    if (!privacyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrivacyOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [privacyOpen]);

  return (
    <footer className="relative bg-[#061525] text-[#F5FAFF] pt-16 pb-24 md:pb-12 overflow-hidden">
      {/* Subtle animated water-wave transition above footer */}
      <div
        className="absolute top-0 inset-x-0 -translate-y-px pointer-events-none overflow-hidden leading-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 76"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="pf-wave-slow w-[108%] -ml-[4%] h-10 sm:h-14 md:h-[68px]"
        >
          <path
            d="M0 0H1440V32C1220 74 960 10 720 44C480 76 220 14 0 42V0Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-4">
            <BrandMark size="md" />
            <p className="text-sm text-[#F5FAFF]/70 leading-relaxed max-w-sm">
              {BUSINESS_INFO.name} — professional drain cleaning, hydro-jetting, and pressure
              washing across Hyderabad, Telangana. Available 24/7 for residential and commercial
              enquiries.
            </p>
            <div className="space-y-2 pt-2 text-sm text-[#F5FAFF]/80">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
                <span>24/7 Service &amp; Emergency Line</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
                <span>Service Area: {BUSINESS_INFO.serviceArea}</span>
              </div>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5FAFF]/70">
              <li>
                <a href="#services" className="hover:text-[#00D4E8] transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#00D4E8] transition-colors">
                  About PureFlow
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#00D4E8] transition-colors">
                  Google Gallery
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-[#00D4E8] transition-colors">
                  Google Reviews
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#00D4E8] transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Services List */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">Cleaning Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5FAFF]/70">
              {SERVICES.slice(0, 6).map((svc) => (
                <li key={svc.id}>
                  <a
                    href={buildWhatsAppUrl(svc.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#00D4E8] transition-colors"
                  >
                    {svc.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact & Directions */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">Direct Contact</h3>
            <div className="mt-4 space-y-3">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="flex items-center gap-2.5 text-sm font-mono-tabular text-[#F5FAFF] hover:text-[#00D4E8] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
                {BUSINESS_INFO.phoneDisplay}
              </a>

              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-sm text-[#25D366] hover:underline"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                WhatsApp Enquiry
              </a>

              <a
                href={directionsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-sm text-[#F5FAFF]/80 hover:text-[#00D4E8] transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
                Google Maps Directions
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F5FAFF]/55">
          <p>
            © {currentYear} {BUSINESS_INFO.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-[#00D4E8] underline-offset-4 hover:underline transition-colors"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00D4E8] transition-colors"
            >
              Google Maps Terms
            </a>
          </div>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {privacyOpen ? (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPrivacyOpen(false);
            }}
            className="fixed inset-0 z-50 bg-[#061525]/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-xl rounded-2xl bg-[#0B1F36] border border-white/15 p-6 sm:p-8 text-[#F5FAFF] max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                <h2 id="privacy-modal-title" className="font-display text-xl font-bold text-white">
                  Privacy Policy
                </h2>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(false)}
                  aria-label="Close privacy policy"
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm text-[#F5FAFF]/78 leading-relaxed">
                <p>
                  <strong className="text-white">PureFlow Drain Cleaning &amp; Pressure Washing</strong>{' '}
                  respects your privacy. Details you enter into our WhatsApp enquiry form (such as
                  your name, phone number, Hyderabad locality, and issue description) are formatted
                  locally in your browser so you can review and send them directly via WhatsApp. We
                  do not sell or share your personal details with third-party data brokers.
                </p>
                <p>
                  <strong className="text-white">Google Maps &amp; Places Integration:</strong> This
                  website integrates official Google Maps Platform features to display PureFlow’s
                  verified office location, business photos, and customer reviews. Use of embedded
                  Google Maps features is subject to the{' '}
                  <a
                    href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00D4E8] underline"
                  >
                    Google Maps/Google Earth Additional Terms of Service
                  </a>{' '}
                  and the{' '}
                  <a
                    href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00D4E8] underline"
                  >
                    Google Privacy Policy
                  </a>
                  .
                </p>
                <p>
                  For any privacy or booking enquiries, contact PureFlow directly at{' '}
                  <a href={BUSINESS_INFO.phoneHref} className="text-[#00D4E8] font-mono-tabular">
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                  .
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </footer>
  );
}
