import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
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
import {BUSINESS_INFO, SHOWCASE_GALLERY_ITEMS} from '../data/business';
import type {GooglePlaceDetails} from '../types/googlePlace';
import {SafeImage} from './SafeImage';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

interface GoogleGallerySectionProps {
  place: GooglePlaceDetails | null;
  isLoading: boolean;
  status: string;
  onRefresh: () => void;
}

interface UnifiedGalleryItem {
  id: string;
  thumbUrl: string;
  fullUrl: string;
  alt: string;
  title?: string;
  caption?: string;
  isLiveGoogle: boolean;
  authorName?: string;
  authorUri?: string;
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
  const [failedGoogleIds, setFailedGoogleIds] = useState<Record<string, true>>({});
  const touchStartX = useRef<number | null>(null);

  const rawGooglePhotos = place?.photos ?? [];
  const photosUri = place?.links.photosUri || BUSINESS_INFO.googleMapsListingUrl;

  // Reset failed tracking if a fresh set of Google photos arrives
  useEffect(() => {
    setFailedGoogleIds({});
  }, [place?.id, rawGooglePhotos.length]);

  const workingGoogleItems: UnifiedGalleryItem[] = useMemo(
    () =>
      rawGooglePhotos
        .filter((photo) => !failedGoogleIds[photo.id])
        .map((photo, idx) => ({
          id: photo.id,
          thumbUrl: photo.thumbUrl,
          fullUrl: photo.fullUrl,
          alt: `PureFlow verified Google Business photo ${idx + 1}`,
          isLiveGoogle: true,
          authorName: photo.authorAttributions[0]?.displayName,
          authorUri: photo.authorAttributions[0]?.uri,
        })),
    [rawGooglePhotos, failedGoogleIds]
  );

  const showcaseItems: UnifiedGalleryItem[] = useMemo(
    () =>
      SHOWCASE_GALLERY_ITEMS.map((item) => ({
        id: item.id,
        thumbUrl: item.src,
        fullUrl: item.src,
        alt: item.alt,
        title: item.title,
        caption: item.caption,
        isLiveGoogle: false,
      })),
    []
  );

  const showingLiveGoogle = !isLoading && workingGoogleItems.length > 0;
  const activeItems = showingLiveGoogle ? workingGoogleItems : showcaseItems;

  const markGooglePhotoFailed = useCallback((photoId: string) => {
    setFailedGoogleIds((prev) => {
      if (prev[photoId]) return prev;
      return {...prev, [photoId]: true};
    });
  }, []);

  const closeLightbox = useCallback(() => {
    setSelectedIdx(null);
    setZoomed(false);
  }, []);

  const showPrev = useCallback(() => {
    if (activeItems.length === 0) return;
    setZoomed(false);
    setSelectedIdx((prev) =>
      prev === null ? 0 : (prev - 1 + activeItems.length) % activeItems.length
    );
  }, [activeItems.length]);

  const showNext = useCallback(() => {
    if (activeItems.length === 0) return;
    setZoomed(false);
    setSelectedIdx((prev) => (prev === null ? 0 : (prev + 1) % activeItems.length));
  }, [activeItems.length]);

  useEffect(() => {
    if (selectedIdx === null) return;
    if (selectedIdx >= activeItems.length) {
      setSelectedIdx(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIdx, activeItems.length, closeLightbox, showPrev, showNext]);

  const activePhoto =
    selectedIdx !== null && selectedIdx < activeItems.length ? activeItems[selectedIdx] : null;

  const canRetryLiveSync = status !== 'unconfigured';

  return (
    <section id="gallery" className="bg-[#F5FAFF] text-[#061525] py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <ScrollRevealCopy>
              <p className="text-sm font-semibold text-[#0077FF] tracking-tight">
                {showingLiveGoogle
                  ? 'Google Business Photo Gallery'
                  : 'Equipment & Service Gallery'}
              </p>
            </ScrollRevealCopy>
            <ScrollRevealHeading
              text={
                showingLiveGoogle
                  ? 'Verified Photos Directly from Our Google Business Listing'
                  : 'PureFlow Equipment, Surfaces & Verified Google Photos'
              }
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] text-balance"
            />
            <ScrollRevealCopy delay={0.12}>
              <p className="mt-3 text-base text-[#061525]/72 leading-relaxed">
                {showingLiveGoogle
                  ? 'Retrieved live from PureFlow’s official Google Business profile with photographer attributions. Tap any photo to inspect full screen.'
                  : 'Explore our high-pressure hydro-jetting and exterior washing showcase below, or open PureFlow’s verified Google Maps listing to view live customer-uploaded photos.'}
              </p>
            </ScrollRevealCopy>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!showingLiveGoogle && canRetryLiveSync ? (
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#061525]/15 bg-white hover:border-[#0077FF] text-sm font-semibold text-[#061525] transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Refresh Live Photos
              </button>
            ) : null}
            <a
              href={photosUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#061525] hover:bg-[#0077FF] text-[#F5FAFF] text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF]"
            >
              <Camera className="w-4 h-4 text-[#00D4E8] shrink-0" aria-hidden="true" />
              View Photos on Google Maps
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
        ) : (
          /* Responsive 3-Column Interactive Gallery (Live Google Photos or Showcase Fallback) */
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeItems.map((photo, idx) => (
                <motion.figure
                  key={photo.id}
                  initial={prefersReducedMotion ? false : {opacity: 0, y: 18}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, margin: '-40px'}}
                  transition={{duration: 0.45, delay: Math.min(idx * 0.05, 0.25)}}
                  className="rounded-2xl overflow-hidden bg-white border border-[#061525]/10 hover:border-[#0077FF]/35 transition-colors group flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-label={`Open ${photo.title || `gallery photo ${idx + 1}`} in full screen`}
                    className="block w-full text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF] cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#061525]">
                      <SafeImage
                        src={photo.thumbUrl}
                        alt={photo.alt}
                        loading="lazy"
                        fallbackTitle={photo.title || 'PureFlow Hyderabad'}
                        onImageError={
                          photo.isLiveGoogle ? () => markGooglePhotoFailed(photo.id) : undefined
                        }
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                  </button>

                  {photo.isLiveGoogle ? (
                    <figcaption className="px-4 py-3 text-xs text-[#061525]/65 flex items-center justify-between gap-2 border-t border-[#061525]/8">
                      <span className="truncate">
                        {photo.authorName ? (
                          <>
                            Photo by{' '}
                            {photo.authorUri ? (
                              <a
                                href={photo.authorUri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-[#061525] underline hover:text-[#0077FF]"
                              >
                                {photo.authorName}
                              </a>
                            ) : (
                              <span className="font-medium text-[#061525]">
                                {photo.authorName}
                              </span>
                            )}
                          </>
                        ) : (
                          'Verified PureFlow Listing Photo'
                        )}
                      </span>
                      <span className="text-[11px] text-[#061525]/45 shrink-0">Google Maps</span>
                    </figcaption>
                  ) : (
                    <figcaption className="p-4 border-t border-[#061525]/8 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="font-display text-sm font-bold text-[#061525]">
                          {photo.title}
                        </p>
                        <p className="mt-1 text-xs text-[#061525]/68 leading-relaxed">
                          {photo.caption}
                        </p>
                      </div>
                      <p className="mt-2.5 text-[11px] font-medium text-[#0077FF]">
                        PureFlow Service Showcase · Tap to zoom
                      </p>
                    </figcaption>
                  )}
                </motion.figure>
              ))}
            </div>

            {!showingLiveGoogle ? (
              <p className="mt-6 text-xs text-[#061525]/60">
                Displayed images highlight PureFlow’s cleaning services and equipment. For verified
                customer-uploaded job photos, open our official{' '}
                <a
                  href={photosUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0077FF] underline hover:text-[#061525]"
                >
                  Google Business Photo Gallery
                </a>
                .
              </p>
            ) : null}
          </>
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
            aria-label="PureFlow photo lightbox"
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
                {selectedIdx + 1} / {activeItems.length}
                {activePhoto.title ? ` · ${activePhoto.title}` : ''}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
                  className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close photo lightbox"
                  className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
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
              {activeItems.length > 1 ? (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous photo"
                  className="flex absolute left-1 sm:left-2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#061525]/70 sm:bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors border border-white/15 sm:border-transparent cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              ) : null}

              <img
                src={activePhoto.fullUrl}
                alt={activePhoto.alt}
                referrerPolicy="no-referrer"
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-[75vh] w-auto object-contain rounded-lg transition-transform duration-300 cursor-zoom-in ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />

              {activeItems.length > 1 ? (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="flex absolute right-1 sm:right-2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#061525]/70 sm:bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors border border-white/15 sm:border-transparent cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              ) : null}
            </div>

            {/* Attribution Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#F5FAFF]/75 border-t border-white/10 pt-3">
              <div>
                {activePhoto.isLiveGoogle ? (
                  activePhoto.authorName ? (
                    <span>
                      Photo attribution:{' '}
                      {activePhoto.authorUri ? (
                        <a
                          href={activePhoto.authorUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#00D4E8] underline"
                        >
                          {activePhoto.authorName}
                        </a>
                      ) : (
                        activePhoto.authorName
                      )}
                    </span>
                  ) : (
                    <span>Verified Google Maps Photo</span>
                  )
                ) : (
                  <span>{activePhoto.caption || 'PureFlow Equipment & Service Showcase'}</span>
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
