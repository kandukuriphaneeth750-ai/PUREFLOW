import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useMapsLibrary} from '@vis.gl/react-google-maps';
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
import {BUSINESS_INFO, VERIFIED_OFFICE_LOCATION} from '../data/business';
import type {GooglePlaceDetails, GooglePlacePhoto} from '../types/googlePlace';
import {SafeImage} from './SafeImage';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

interface GoogleGallerySectionProps {
  place: GooglePlaceDetails | null;
  isLoading: boolean;
  status: string;
  hasMapsSdk: boolean;
  onRefresh: () => void;
}

function GoogleWordmark() {
  return (
    <span className="inline-flex items-center font-semibold tracking-tight text-sm" aria-label="Google">
      <span className="text-[#4285F4]">G</span>
      <span className="text-[#EA4335]">o</span>
      <span className="text-[#FBBC05]">o</span>
      <span className="text-[#4285F4]">g</span>
      <span className="text-[#34A853]">l</span>
      <span className="text-[#EA4335]">e</span>
    </span>
  );
}

interface PlacesUiKitPhotoCardProps {
  placeId: string;
  onWidgetError: () => void;
}

/**
 * Imperatively mounts Google's official Places UI Kit <gmp-place-details> web component
 * (per CF8) so verified Google Business photos with interactive lightbox render even when
 * the standalone Place Photos REST media endpoint hits demo-key quota limits.
 */
function PlacesUiKitPhotoCard({placeId, onWidgetError}: PlacesUiKitPhotoCardProps) {
  const placesLibrary = useMapsLibrary('places');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onErrorRef = useRef(onWidgetError);
  const [widgetLoaded, setWidgetLoaded] = useState(false);

  useEffect(() => {
    onErrorRef.current = onWidgetError;
  }, [onWidgetError]);

  useEffect(() => {
    const host = hostRef.current;
    if (!placesLibrary || !host || !placeId) return;

    let cancelled = false;
    setWidgetLoaded(false);
    host.innerHTML = '';

    const detailsEl = document.createElement('gmp-place-details') as HTMLElement & {
      internalUsageAttributionIds?: string[];
    };
    detailsEl.setAttribute('internal-usage-attribution-ids', GMP_ATTRIBUTION_ID);
    detailsEl.internalUsageAttributionIds = [GMP_ATTRIBUTION_ID];
    detailsEl.style.width = '100%';
    detailsEl.style.maxWidth = '400px';
    detailsEl.style.height = '430px';
    detailsEl.style.border = 'none';
    detailsEl.style.margin = '0 auto';
    detailsEl.style.display = 'block';
    detailsEl.style.colorScheme = 'light';

    const requestEl = document.createElement('gmp-place-details-place-request') as HTMLElement & {
      place?: string;
    };
    requestEl.setAttribute('place', placeId);
    requestEl.place = placeId;

    const mediaEl = document.createElement('gmp-place-media');
    mediaEl.setAttribute('lightbox-preferred', '');

    const nameEl = document.createElement('gmp-place-name');
    const ratingEl = document.createElement('gmp-place-rating');
    const addressEl = document.createElement('gmp-place-address');
    const hoursEl = document.createElement('gmp-place-opening-hours');
    const attributionEl = document.createElement('gmp-place-attribution');
    attributionEl.setAttribute('light-scheme-color', 'gray');
    attributionEl.setAttribute('dark-scheme-color', 'white');

    detailsEl.appendChild(requestEl);
    detailsEl.appendChild(mediaEl);
    detailsEl.appendChild(nameEl);
    detailsEl.appendChild(ratingEl);
    detailsEl.appendChild(addressEl);
    detailsEl.appendChild(hoursEl);
    detailsEl.appendChild(attributionEl);

    const handleLoad = () => {
      if (!cancelled) setWidgetLoaded(true);
    };
    const handleError = () => {
      if (!cancelled) onErrorRef.current();
    };

    detailsEl.addEventListener('gmp-load', handleLoad);
    detailsEl.addEventListener('gmp-error', handleError);
    host.appendChild(detailsEl);

    return () => {
      cancelled = true;
      detailsEl.removeEventListener('gmp-load', handleLoad);
      detailsEl.removeEventListener('gmp-error', handleError);
      host.innerHTML = '';
    };
  }, [placesLibrary, placeId]);

  return (
    <div className="relative w-full min-h-[430px] flex items-center justify-center bg-[#F8FBFF]">
      {!widgetLoaded ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-xs text-[#061525]/60 pointer-events-none">
          <div className="w-7 h-7 rounded-full border-2 border-[#0077FF] border-t-transparent animate-spin" />
          <span>Loading live Google Business photo card…</span>
        </div>
      ) : null}
      <div ref={hostRef} className="w-full flex justify-center" />
    </div>
  );
}

export function GoogleGallerySection({
  place,
  isLoading,
  status,
  hasMapsSdk,
  onRefresh,
}: GoogleGallerySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [sectionInView, setSectionInView] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, true>>({});
  const [uiKitFailed, setUiKitFailed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const rawPhotos: GooglePlacePhoto[] = place?.photos ?? [];
  const photosUri = place?.links.photosUri || BUSINESS_INFO.googleMapsListingUrl;
  const placeUri = place?.googleMapsUri || BUSINESS_INFO.googleMapsListingUrl;
  const verifiedPlaceId = place?.id || VERIFIED_OFFICE_LOCATION.placeId;

  // Defer live photo requests until the visitor approaches #gallery
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || sectionInView) return;

    if (typeof IntersectionObserver === 'undefined') {
      setSectionInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSectionInView(true);
          observer.disconnect();
        }
      },
      {rootMargin: '280px'}
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [sectionInView]);

  // Reset failed photo tracking whenever a fresh place response arrives
  useEffect(() => {
    setFailedPhotoIds({});
    setUiKitFailed(false);
  }, [place?.id, rawPhotos.length]);

  const photos = useMemo(
    () => rawPhotos.filter((photo) => !failedPhotoIds[photo.id]),
    [rawPhotos, failedPhotoIds]
  );

  // Deduplicated verified Google photo contributors from live Place Details metadata
  const verifiedContributors = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{displayName: string; uri?: string; photoUri?: string}> = [];
    for (const photo of rawPhotos) {
      for (const attr of photo.authorAttributions) {
        if (!attr.displayName || seen.has(attr.displayName)) continue;
        seen.add(attr.displayName);
        list.push(attr);
      }
    }
    return list;
  }, [rawPhotos]);

  const markPhotoFailed = useCallback((photoId: string) => {
    setFailedPhotoIds((prev) => {
      if (prev[photoId]) return prev;
      return {...prev, [photoId]: true};
    });
  }, []);

  const handleUiKitError = useCallback(() => {
    setUiKitFailed(true);
  }, []);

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
    if (selectedIdx >= photos.length) {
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
  }, [selectedIdx, photos.length, closeLightbox, showPrev, showNext]);

  const activePhoto =
    selectedIdx !== null && selectedIdx < photos.length ? photos[selectedIdx] : null;
  const canRetrySync = status !== 'unconfigured';
  const displayPhotoCount = photos.length > 0 ? photos.length : rawPhotos.length;
  const showPlacesUiKitCard = hasMapsSdk && !uiKitFailed && sectionInView;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="bg-[#F5FAFF] text-[#061525] py-20 md:py-28 border-t border-[#061525]/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header matching GoogleReviewsSection */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <ScrollRevealCopy>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0077FF]">
                <span>Live</span>
                <GoogleWordmark />
                <span>Business Photos</span>
              </div>
            </ScrollRevealCopy>
            <ScrollRevealHeading
              text="Verified Photos from PureFlow’s Google Business Listing"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] text-balance"
            />
            <ScrollRevealCopy delay={0.12}>
              <p className="mt-3 text-base text-[#061525]/72 leading-relaxed">
                Project and business photos are loaded directly from PureFlow’s verified Google
                Business profile via Google Maps Platform with photographer attributions.
              </p>
            </ScrollRevealCopy>
          </div>

          {/* Live Google Photo Count Summary Badge (matches GoogleReviewsSection rating card) */}
          {displayPhotoCount > 0 ? (
            <div className="flex items-center gap-5 px-6 py-4 rounded-2xl bg-white border border-[#061525]/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <Camera className="w-6 h-6 text-[#0077FF] shrink-0" aria-hidden="true" />
                <span className="font-display font-mono-tabular text-3xl font-bold text-[#061525] leading-none">
                  {displayPhotoCount}
                </span>
              </div>
              <div className="h-10 w-px bg-[#061525]/12" aria-hidden="true" />
              <div className="text-xs text-[#061525]/70">
                <div className="flex items-center gap-1.5 font-semibold text-[#061525]">
                  <GoogleWordmark />
                  <span>Photos</span>
                </div>
                <p className="mt-1">Verified Google Maps listing</p>
              </div>
            </div>
          ) : null}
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
        ) : photos.length > 0 && sectionInView ? (
          /* Live Verified Google Business Photos Grid */
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {photos.map((photo, idx) => (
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
                    aria-label={`Open Google Business photo ${idx + 1} in full screen`}
                    className="block w-full text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF] cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#061525]">
                      <SafeImage
                        src={photo.thumbUrl}
                        alt={`PureFlow verified Google Business photo ${idx + 1}`}
                        loading="lazy"
                        onImageError={() => markPhotoFailed(photo.id)}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                  </button>

                  {/* Required Google Photo Author Attribution */}
                  <figcaption className="px-4 py-3 text-xs text-[#061525]/65 flex items-center justify-between gap-2 border-t border-[#061525]/8">
                    <span className="truncate">
                      {photo.authorAttributions[0] ? (
                        <>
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
                        </>
                      ) : (
                        'Verified Google Maps Photo'
                      )}
                    </span>
                    <span className="text-[11px] text-[#061525]/45 shrink-0">Google Maps</span>
                  </figcaption>
                </motion.figure>
              ))}
            </div>

            {/* Footer Action Bar matching GoogleReviewsSection */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#061525]/55">
                Photos sourced directly from PureFlow’s official Google Maps listing. Tap any image
                to zoom.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={photosUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                  View All Photos on Google Maps
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        ) : showPlacesUiKitCard ? (
          /* Official Google Places UI Kit Photo Card (<gmp-place-details> with <gmp-place-media lightbox-preferred>) */
          <div className="rounded-2xl bg-white border border-[#061525]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#061525]/10 p-4 sm:p-5 flex items-center justify-center bg-[#F8FBFF]">
              <PlacesUiKitPhotoCard
                placeId={verifiedPlaceId}
                onWidgetError={handleUiKitError}
              />
            </div>

            <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center gap-6">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#061525]">
                  <GoogleWordmark />
                  <span>Business Photos</span>
                </div>

                {verifiedContributors.length > 0 ? (
                  <div className="mt-5">
                    <p className="text-xs font-semibold text-[#061525]/60">
                      Verified Google Photo Contributors
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {verifiedContributors.map((contributor) => (
                        <a
                          key={contributor.displayName}
                          href={contributor.uri || photosUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5FAFF] border border-[#061525]/10 hover:border-[#0077FF]/40 text-xs font-medium text-[#061525] transition-colors"
                        >
                          {contributor.photoUri ? (
                            <img
                              src={contributor.photoUri}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-5 h-5 rounded-full object-cover shrink-0"
                            />
                          ) : null}
                          <span>{contributor.displayName}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#061525]/8">
                <a
                  href={photosUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                  View All Google Photos
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href={placeUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#061525]/15 hover:bg-[#F5FAFF] text-sm font-semibold text-[#061525] whitespace-nowrap transition-colors"
                >
                  Open Google Profile
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                {canRetrySync ? (
                  <button
                    type="button"
                    onClick={onRefresh}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#061525]/15 hover:bg-[#F5FAFF] text-sm font-semibold text-[#061525] whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Retry Sync
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          /* Honest Verified Google Business Photos Card — Matches GoogleReviewsSection (Zero Stock Substitutes) */
          <div className="rounded-2xl bg-white border border-[#061525]/10 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#061525]">
                <GoogleWordmark />
                <span>Business Photos</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-[#061525]">
                View Verified PureFlow Work Photos Directly on Google Maps
              </h3>
              <p className="mt-2 text-sm text-[#061525]/70 leading-relaxed">
                We only display authentic customer and business photos retrieved directly from
                Google’s official API and never substitute generic stock images. Open PureFlow’s
                verified Google Business profile to browse real drain cleaning and pressure washing
                photos from Hyderabad.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {canRetrySync ? (
                <button
                  type="button"
                  onClick={onRefresh}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#061525]/15 hover:bg-[#F5FAFF] text-sm font-semibold text-[#061525] whitespace-nowrap transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Retry Sync
                </button>
              ) : null}
              <a
                href={placeUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#061525]/15 hover:bg-[#F5FAFF] text-sm font-semibold text-[#061525] whitespace-nowrap transition-colors"
              >
                Open Google Profile
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={photosUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                View Google Photos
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
              {photos.length > 1 ? (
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
                  className="flex absolute right-1 sm:right-2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#061525]/70 sm:bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors border border-white/15 sm:border-transparent cursor-pointer"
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
