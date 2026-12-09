import {useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {BUSINESS_INFO} from '../data/business';
import type {GooglePlaceDetails, GooglePlacePhoto} from '../types/googlePlace';
import {SafeImage} from './SafeImage';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

interface GoogleGallerySectionProps {
  place: GooglePlaceDetails | null;
  isLoading: boolean;
  status: string;
  onRefresh: () => void;
}

export function GoogleGallerySection({
  place,
  isLoading,
  status,
  onRefresh,
}: GoogleGallerySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const photos: GooglePlacePhoto[] = place?.photos ?? [];
  const photosUri = place?.links.photosUri || BUSINESS_INFO.googleMapsListingUrl;

  const closeLightbox = useCallback(() => {
    setSelectedIdx(null);
    setZoomed(false);
  }, []);

  const showPrev = useCallback(() => {
    if (photos.length === 0) return;
    setZoomed(false);
    setSelectedIdx((prev) => (prev === null ? 0 : (prev - 1 + photos.length) % photos.length));
  }, [photos.length]);

  const showNext = useCallback(() => {
    if (photos.length === 0) return;
    setZoomed(false);
    setSelectedIdx((prev) => (prev === null ? 0 : (prev + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIdx, closeLightbox, showPrev, showNext]);

  const activePhoto = selectedIdx !== null ? photos[selectedIdx] : null;

  return (
    <section id="gallery" className="bg-[#F5FAFF] text-[#061525] py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <ScrollRevealCopy>
              <p className="text-sm font-semibold text-[#0077FF] tracking-tight">
                Google Business Photo Gallery
              </p>
            </ScrollRevealCopy>
            <ScrollRevealHeading
              text="Verified Photos Directly from Our Google Business Listing"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] text-balance"
            />
            <ScrollRevealCopy delay={0.12}>
              <p className="mt-3 text-base text-[#061525]/72 leading-relaxed">
                Retrieved through the official Google Places API with photographer attributions. We
                never display fabricated imagery as completed customer projects.
              </p>
            </ScrollRevealCopy>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={photosUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#061525] hover:bg-[#0077FF] text-[#F5FAFF] text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF]"
            >
              View More Photos on Google Maps
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({length: 6}).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/3] rounded-2xl bg-[#061525]/[0.06] animate-pulse"
              />
            ))}
          </div>
        ) : photos.length > 0 ? (
          /* Live Google Business Masonry Gallery */
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {photos.map((photo, idx) => (
              <motion.figure
                key={photo.id}
                initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, margin: '-40px'}}
                transition={{duration: 0.45, delay: Math.min(idx * 0.05, 0.25)}}
                className="break-inside-avoid rounded-2xl overflow-hidden bg-white border border-[#061525]/10 group"
              >
                <button
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  aria-label={`Open Google Business photo ${idx + 1} in full screen`}
                  className="block w-full text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF]"
                >
                  <div className="overflow-hidden bg-[#061525]">
                    <SafeImage
                      src={photo.thumbUrl}
                      alt={`PureFlow Google Business photo ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-auto object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                </button>

                {/* Required Google Photo Author Attribution */}
                {photo.authorAttributions.length > 0 ? (
                  <figcaption className="px-4 py-3 text-xs text-[#061525]/65 flex items-center justify-between gap-2 border-t border-[#061525]/8">
                    <span className="truncate">
                      Photo by{' '}
                      {photo.authorAttributions[0].uri ? (
                        <a
                          href={photo.authorAttributions[0].uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#061525] underline hover:text-[#0077FF]"
                        >
                          {photo.authorAttributions[0].displayName}
                        </a>
                      ) : (
                        <span className="font-medium text-[#061525]">
                          {photo.authorAttributions[0].displayName}
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] text-[#061525]/45 shrink-0">Google Maps</span>
                  </figcaption>
                ) : null}
              </motion.figure>
            ))}
          </div>
        ) : (
          /* Honest Graceful Fallback State when no live Google photos are returned */
          <div className="rounded-2xl bg-white border border-[#061525]/10 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-xl">
              <span className="p-3 rounded-xl bg-[#F5FAFF] border border-[#0077FF]/15 text-[#0077FF] shrink-0">
                <Camera className="w-6 h-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-[#061525]">
                  {status === 'ok'
                    ? 'No Public Google Business Photos Available Yet'
                    : 'Live Google Business Gallery Ready to Connect'}
                </h3>
                <p className="mt-1.5 text-sm text-[#061525]/70 leading-relaxed">
                  {status === 'ok'
                    ? 'PureFlow’s Google Business listing currently has no public photos returned via Places API. Visit our verified Google Maps listing directly or check back as new project photos are uploaded.'
                    : 'Authorized Google Business photos appear here automatically once Places API (New) credentials are active. View verified photos directly on our Google Maps listing below.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#061525]/15 text-sm font-semibold text-[#061525] hover:bg-[#061525]/5 transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Retry Sync
              </button>
              <a
                href={photosUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Open Google Photos
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Touch & Keyboard Lightbox */}
      <AnimatePresence>
        {activePhoto && selectedIdx !== null ? (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            role="dialog"
            aria-modal="true"
            aria-label="Google Business photo lightbox"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              touchStartX.current = null;
              if (delta > 50) showPrev();
              else if (delta < -50) showNext();
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            className="fixed inset-0 z-50 bg-[#061525]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          >
            {/* Lightbox Top Bar */}
            <div className="flex items-center justify-between gap-4 text-[#F5FAFF]">
              <span className="font-mono-tabular text-xs sm:text-sm text-[#F5FAFF]/80">
                {selectedIdx + 1} / {photos.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
                  className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close photo lightbox"
                  className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) closeLightbox();
              }}
              className="relative flex-1 flex items-center justify-center overflow-auto my-4"
            >
              {photos.length > 1 ? (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous photo"
                  className="flex absolute left-1 sm:left-2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#061525]/70 sm:bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors border border-white/15 sm:border-transparent"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              ) : null}

              <img
                src={activePhoto.fullUrl}
                alt={`PureFlow verified Google photo ${selectedIdx + 1}`}
                referrerPolicy="no-referrer"
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-[75vh] w-auto object-contain rounded-lg transition-transform duration-300 cursor-zoom-in ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />

              {photos.length > 1 ? (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="flex absolute right-1 sm:right-2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#061525]/70 sm:bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors border border-white/15 sm:border-transparent"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              ) : null}
            </div>

            {/* Attribution Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#F5FAFF]/75 border-t border-white/10 pt-3">
              <div>
                {activePhoto.authorAttributions[0] ? (
                  <span>
                    Photo attribution:{' '}
                    {activePhoto.authorAttributions[0].uri ? (
                      <a
                        href={activePhoto.authorAttributions[0].uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#00D4E8] underline"
                      >
                        {activePhoto.authorAttributions[0].displayName}
                      </a>
                    ) : (
                      activePhoto.authorAttributions[0].displayName
                    )}
                  </span>
                ) : (
                  <span>Verified Google Maps Photo</span>
                )}
              </div>
              <span className="text-[#F5FAFF]/50">Swipe or use arrow keys to navigate</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
