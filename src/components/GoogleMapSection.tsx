import {useCallback, useEffect, useRef, useState} from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {Clock, ExternalLink, MapPin, Navigation, Phone} from 'lucide-react';
import {BUSINESS_INFO, HYDERABAD_AREAS} from '../data/business';
import type {GooglePlaceDetails} from '../types/googlePlace';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
const MAP_ID = (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID').trim();

interface OfficeMapMarkerProps {
  position: {lat: number; lng: number};
  businessName: string;
  address: string | null;
  directionsUri: string;
}

function OfficeMapMarker({
  position,
  businessName,
  address,
  directionsUri,
}: OfficeMapMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  const handleClose = useCallback(() => setInfoOpen(false), []);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={businessName}
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#0077FF" borderColor="#061525" glyphColor="#F5FAFF" />
      </AdvancedMarker>

      {infoOpen && marker ? (
        <InfoWindow anchor={marker} onClose={handleClose}>
          <div className="text-[#061525] max-w-[230px] p-1">
            <p className="font-display text-sm font-bold leading-snug">{businessName}</p>
            {address ? (
              <p className="mt-1 text-xs text-[#061525]/75 leading-relaxed">{address}</p>
            ) : null}
            <a
              href={directionsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0077FF] hover:underline"
            >
              Get Directions →
            </a>
          </div>
        </InfoWindow>
      ) : null}
    </>
  );
}

interface GoogleMapSectionProps {
  place: GooglePlaceDetails | null;
  isLoading: boolean;
}

export function GoogleMapSection({place, isLoading}: GoogleMapSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shouldRenderMap, setShouldRenderMap] = useState(false);

  // Lazy-load Google Maps JS API only when the map section enters near-viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldRenderMap) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldRenderMap(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRenderMap(true);
          observer.disconnect();
        }
      },
      {rootMargin: '240px'}
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRenderMap]);

  const location = place?.location ?? null;
  const businessName = place?.displayName || BUSINESS_INFO.name;
  const verifiedAddress = place?.formattedAddress || null;
  const directionsUri = place?.links.directionsUri || BUSINESS_INFO.googleMapsListingUrl;
  const mapsListingUri = place?.googleMapsUri || BUSINESS_INFO.googleMapsListingUrl;

  return (
    <section
      id="location"
      ref={sectionRef}
      className="bg-[#061525] text-[#F5FAFF] py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <ScrollRevealCopy>
            <p className="text-sm font-semibold text-[#00D4E8] tracking-tight">
              Verified Office Location &amp; Service Area
            </p>
          </ScrollRevealCopy>
          <ScrollRevealHeading
            text="Find PureFlow on Google Maps & Across Hyderabad"
            className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance"
          />
          <ScrollRevealCopy delay={0.12}>
            <p className="mt-3 text-base text-[#F5FAFF]/72 leading-relaxed">
              Our verified office pin is resolved directly from PureFlow’s official Google Maps
              listing, while our mobile teams serve residential and commercial properties throughout
              Hyderabad.
            </p>
          </ScrollRevealCopy>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Google Map Canvas (CF2: explicit height container) */}
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-white/12 bg-[#0B1F36] h-[360px] sm:h-[430px] lg:h-auto lg:min-h-[440px] relative">
            {shouldRenderMap && MAPS_API_KEY && location ? (
              <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN">
                <GoogleMap
                  defaultCenter={location}
                  defaultZoom={16}
                  mapId={MAP_ID}
                  gestureHandling="cooperative"
                  internalUsageAttributionIds={[GMP_ATTRIBUTION_ID]}
                  className="w-full h-full"
                >
                  <OfficeMapMarker
                    position={location}
                    businessName={businessName}
                    address={verifiedAddress}
                    directionsUri={directionsUri}
                  />
                </GoogleMap>
              </APIProvider>
            ) : isLoading ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-sm text-[#F5FAFF]/70 p-6">
                <div className="w-8 h-8 rounded-full border-2 border-[#00D4E8] border-t-transparent animate-spin" />
                <span>Resolving verified PureFlow location from Google Maps…</span>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-gradient-to-br from-[#0B1F36] via-[#061525] to-[#0a2342]">
                <span className="w-12 h-12 rounded-2xl bg-[#0077FF]/20 border border-[#00D4E8]/35 flex items-center justify-center text-[#00D4E8] mb-4">
                  <MapPin className="w-6 h-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-lg font-bold text-white">{businessName}</h3>
                <p className="mt-2 text-sm text-[#F5FAFF]/72 max-w-md leading-relaxed">
                  {verifiedAddress
                    ? verifiedAddress
                    : 'Open PureFlow’s verified Google Maps listing directly for exact turn-by-turn office directions in Hyderabad.'}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={directionsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                    Get Directions
                  </a>
                  <a
                    href={mapsListingUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-white/15 hover:bg-white/10 text-[#F5FAFF] text-sm font-semibold whitespace-nowrap transition-colors"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Verified Office Details + Separate Hyderabad Service Coverage */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {/* Verified Office Info Card */}
            <div className="rounded-2xl bg-[#0B1F36] border border-white/10 p-6 sm:p-7">
              <p className="text-xs font-semibold text-[#00D4E8]">Verified Business Listing</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-white leading-snug">
                {businessName}
              </h3>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#00D4E8] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#F5FAFF]/55">Verified Office Address</dt>
                    <dd className="mt-0.5 text-[#F5FAFF]/90 leading-relaxed">
                      {verifiedAddress ||
                        'Available on PureFlow’s verified Google Maps listing (Hyderabad, Telangana)'}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#00D4E8] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#F5FAFF]/55">Business Hours</dt>
                    <dd className="mt-0.5 text-[#F5FAFF]/90">{BUSINESS_INFO.hoursLabel}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#00D4E8] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#F5FAFF]/55">Direct Contact</dt>
                    <dd className="mt-0.5">
                      <a
                        href={BUSINESS_INFO.phoneHref}
                        className="font-mono-tabular font-medium text-[#F5FAFF] hover:text-[#00D4E8] transition-colors"
                      >
                        {BUSINESS_INFO.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap gap-3">
                <a
                  href={directionsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Get Directions
                </a>
                <a
                  href={mapsListingUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 hover:bg-white/10 text-[#F5FAFF] text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  Google Maps
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Separate Hyderabad Service-Area Coverage */}
            <div className="rounded-2xl bg-[#0B1F36] border border-white/10 p-6">
              <h3 className="font-display text-base font-bold text-white">
                Hyderabad Service Coverage
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#F5FAFF]/70 leading-relaxed">
                Separate from our office pin above, PureFlow dispatches across Greater Hyderabad,
                Telangana:
              </p>
              <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm text-[#F5FAFF]/85">
                {HYDERABAD_AREAS.map((area, idx) => (
                  <span key={area} className="inline-flex items-center gap-2.5">
                    {idx > 0 ? (
                      <span className="text-[#00D4E8]/45" aria-hidden="true">
                        ·
                      </span>
                    ) : null}
                    <span>{area}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
