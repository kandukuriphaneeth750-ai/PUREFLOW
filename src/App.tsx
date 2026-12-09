import {useEffect, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {ContactBookingSection} from './components/ContactBookingSection';
import {FaqSection} from './components/FaqSection';
import {FloatingContactControls} from './components/FloatingContactControls';
import {Footer} from './components/Footer';
import {GoogleGallerySection} from './components/GoogleGallerySection';
import {GoogleMapSection} from './components/GoogleMapSection';
import {GoogleReviewsSection} from './components/GoogleReviewsSection';
import {HeroSection} from './components/HeroSection';
import {Navbar} from './components/Navbar';
import {ServicesSection} from './components/ServicesSection';
import {useGooglePlace} from './hooks/useGooglePlace';

export default function App() {
  const {place, isLoading, status, refresh} = useGooglePlace();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Listen for Google Maps Platform quota / auth failure events (Demo Key Quota Defense)
  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Keep canonical link aligned with current host in SPA context
  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical && typeof window !== 'undefined') {
      canonical.href = `${window.location.origin}${window.location.pathname}`;
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#061525] text-[#F5FAFF]">
      {/* Google Maps Platform Quota Notice Banner (compact, non-intrusive) */}
      {mapsQuotaExceeded ? (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      ) : null}

      <Navbar />

      <main>
        <HeroSection />
        <ServicesSection />
        <AboutSection />
        <GoogleGallerySection
          place={place}
          isLoading={isLoading}
          status={status}
          onRefresh={() => void refresh()}
        />
        <GoogleReviewsSection place={place} isLoading={isLoading} />
        <GoogleMapSection place={place} isLoading={isLoading} />
        <ContactBookingSection />
        <FaqSection />
      </main>

      <Footer place={place} />
      <FloatingContactControls place={place} />
    </div>
  );
}
