import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Menu, MessageCircle, Phone, X} from 'lucide-react';
import {BUSINESS_INFO, buildWhatsAppUrl} from '../data/business';
import {BrandMark} from './BrandMark';

const NAV_LINKS = [
  {label: 'Services', href: '#services'},
  {label: 'Gallery', href: '#gallery'},
  {label: 'Reviews', href: '#reviews'},
  {label: 'Contact', href: '#contact'},
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[#061525]/92 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-[#061525]/75 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean brand wordmark */}
        <a
          href="#top"
          aria-label="PureFlow Home"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4E8] rounded-md"
        >
          <BrandMark size="md" />
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F5FAFF]/80"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-white transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#00D4E8] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4E8] rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (desktop) + hamburger trigger (mobile) */}
        <div className="flex items-center shrink-0">
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061525]"
          >
            Get a Quote
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#F5FAFF] hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4E8]"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-nav-drawer"
            initial={{opacity: 0, y: -12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -12}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="md:hidden bg-[#061525] border-b border-white/10 px-4 pb-6 pt-2"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col divide-y divide-white/8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-3.5 text-base font-medium text-[#F5FAFF]/90 hover:text-[#00D4E8] transition-colors flex items-center justify-between"
                >
                  <span>{link.label}</span>
                </a>
              ))}
            </nav>

            <div className="mt-5 grid grid-cols-1 gap-3">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 min-h-[46px] px-4 py-3 rounded-lg bg-[#25D366] text-[#04180c] font-semibold text-sm whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Get a Quote on WhatsApp
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 min-h-[46px] px-4 py-3 rounded-lg border border-white/15 text-[#F5FAFF] font-medium text-sm font-mono-tabular whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#00D4E8] shrink-0" />
                Call {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
