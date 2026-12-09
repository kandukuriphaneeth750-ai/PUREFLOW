import dotenv from 'dotenv';
import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const OFFICIAL_LISTING_URL = 'https://maps.app.goo.gl/kxk8De4voTZErYAA8?g_st=aw';
const DEFAULT_CANONICAL_ORIGIN = 'https://pureflowhyderabad.com';
const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

const PHOTO_RESOURCE_REGEX = /^places\/([A-Za-z0-9_-]{15,128})\/photos\/([A-Za-z0-9_-]{10,512})$/;
const PLACE_ID_REGEX = /^(?=.*[A-Za-z])[A-Za-z0-9_-]{15,128}$/;
const GOOGLE_API_KEY_REGEX = /^AIza[0-9A-Za-z_-]{20,}$/;
const SAFE_HOST_REGEX = /^[a-zA-Z0-9.-]{1,253}(?::\d{1,5})?$/;

const ALLOWED_REDIRECT_HOSTS = new Set([
  'maps.app.goo.gl',
  'www.google.com',
  'maps.google.com',
  'google.com',
]);

// Cache ONLY the resolved Place ID (indefinite caching of place_id is permitted by Google Maps Platform ToS).
// Photo resource names and reviews are NOT cached across sessions to remain compliant with ToS §3.2.3(b).
let resolvedPlaceIdCache: string | null =
  process.env.GOOGLE_PLACE_ID && PLACE_ID_REGEX.test(process.env.GOOGLE_PLACE_ID.trim())
    ? process.env.GOOGLE_PLACE_ID.trim()
    : null;

let inFlightPlaceRequest: Promise<PlaceFetchResult> | null = null;
let photoProxyQueue: Promise<void> = Promise.resolve();
let photoQuotaBackoffUntil = 0;
const PHOTO_QUOTA_BACKOFF_MS = 60_000;

interface PlaceAuthorAttribution {
  displayName?: string;
  uri?: string;
  photoUri?: string;
}

interface RawGooglePhoto {
  name: string;
  widthPx?: number;
  heightPx?: number;
  authorAttributions?: PlaceAuthorAttribution[];
}

interface RawGoogleReview {
  name?: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: {text?: string; languageCode?: string};
  originalText?: {text?: string; languageCode?: string};
  authorAttribution?: PlaceAuthorAttribution;
  publishTime?: string;
}

interface PlaceFetchResult {
  httpStatus: number;
  body: Record<string, unknown>;
}

// Per-IP sliding-window rate limiter to protect API quota and mitigate abuse
const ipBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 40;

function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const timestamps = (ipBuckets.get(key) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.setHeader('Retry-After', '60');
    res.status(429).json({
      status: 'rate_limited',
      quotaExceeded: false,
      message: 'Too many requests. Please try again in a moment.',
      listingUrl: OFFICIAL_LISTING_URL,
    });
    return;
  }

  timestamps.push(now);
  ipBuckets.set(key, timestamps);

  if (ipBuckets.size > 500) {
    for (const [bucketKey, list] of ipBuckets.entries()) {
      if (list.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        ipBuckets.delete(bucketKey);
      }
    }
  }
  next();
}

function getServerGoogleApiKey(): {key: string; isBrowserKeyFallback: boolean} {
  const serverKey = (process.env.GOOGLE_MAPS_API_KEY || '').trim();
  if (GOOGLE_API_KEY_REGEX.test(serverKey)) {
    return {key: serverKey, isBrowserKeyFallback: false};
  }
  const browserKey = (process.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  if (GOOGLE_API_KEY_REGEX.test(browserKey)) {
    return {key: browserKey, isBrowserKeyFallback: true};
  }
  return {key: '', isBrowserKeyFallback: false};
}

function buildGooglePlacesHeaders(
  apiKey: string,
  isBrowserKeyFallback: boolean,
  fieldMask?: string,
  includeJsonContentType = false
): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Goog-Api-Key': apiKey,
    'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
  };
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  if (fieldMask) {
    headers['X-Goog-FieldMask'] = fieldMask;
  }
  // When using an HTTP-referrer-restricted browser key in AI Studio preview,
  // send the trusted server-configured APP_URL origin as Referer.
  if (isBrowserKeyFallback && process.env.APP_URL) {
    try {
      const parsed = new URL(process.env.APP_URL.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        headers.Referer = `${parsed.protocol}//${parsed.host}/`;
      }
    } catch {
      // Ignore malformed APP_URL
    }
  }
  return headers;
}

function sanitizeSafeExternalUrl(raw?: string): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (trimmed.length > 2048 || /[\r\n\0]/.test(trimmed)) return undefined;
  const normalized = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function isAllowedGooglePhotoHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === 'lh3.googleusercontent.com' ||
    lower.endsWith('.googleusercontent.com') ||
    lower.endsWith('.gstatic.com') ||
    lower === 'maps.googleapis.com'
  );
}

function sanitizeGooglePhotoRedirectUrl(raw?: string): string | undefined {
  const safe = sanitizeSafeExternalUrl(raw);
  if (!safe) return undefined;
  try {
    const parsed = new URL(safe);
    if (parsed.protocol === 'https:' && isAllowedGooglePhotoHost(parsed.hostname)) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveSafePublicOrigin(req: Request): string {
  const envOrigin = process.env.APP_URL?.trim();
  if (envOrigin) {
    try {
      const parsed = new URL(envOrigin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      // Fall through to validated Host header check
    }
  }

  const rawHost = (req.get('host') || '').trim();
  if (SAFE_HOST_REGEX.test(rawHost) && !rawHost.includes('..')) {
    const proto = req.protocol === 'https' ? 'https' : 'http';
    try {
      const candidate = new URL(`${proto}://${rawHost}`);
      return `${candidate.protocol}//${candidate.host}`;
    } catch {
      return DEFAULT_CANONICAL_ORIGIN;
    }
  }

  return DEFAULT_CANONICAL_ORIGIN;
}

async function resolveListingSearchQuery(): Promise<string> {
  const defaultQuery = 'PureFlow Drain Cleaning & Pressure Washing Services Hyderabad Telangana';
  try {
    const response = await fetch(OFFICIAL_LISTING_URL, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': 'PureFlowWebServer/1.0',
      },
      signal: AbortSignal.timeout(5000),
    });

    const locationHeader = response.headers.get('location');
    if (!locationHeader) return defaultQuery;

    const targetUrl = new URL(locationHeader);
    if (targetUrl.protocol !== 'https:' || !ALLOWED_REDIRECT_HOSTS.has(targetUrl.hostname)) {
      return defaultQuery;
    }

    const match = targetUrl.pathname.match(/\/maps\/place\/([^/]+)/);
    if (match && match[1]) {
      const decoded = decodeURIComponent(match[1].replace(/\+/g, ' ')).trim();
      if (decoded.length > 5 && decoded.length < 240) {
        return decoded;
      }
    }
    return defaultQuery;
  } catch {
    return defaultQuery;
  }
}

async function resolvePureFlowPlaceId(
  apiKey: string,
  isBrowserKeyFallback: boolean
): Promise<{placeId?: string; quotaExceeded?: boolean; errorStatus?: number}> {
  if (resolvedPlaceIdCache) {
    return {placeId: resolvedPlaceIdCache};
  }

  const textQuery = await resolveListingSearchQuery();

  const searchRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: buildGooglePlacesHeaders(
      apiKey,
      isBrowserKeyFallback,
      'places.id,places.displayName,places.formattedAddress',
      true
    ),
    body: JSON.stringify({
      textQuery,
      languageCode: 'en',
      regionCode: 'IN',
      maxResultCount: 3,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!searchRes.ok) {
    const errPayload = (await searchRes.json().catch(() => ({}))) as {
      error?: {status?: string};
    };
    const isQuota =
      searchRes.status === 429 || errPayload?.error?.status === 'RESOURCE_EXHAUSTED';
    return {
      quotaExceeded: isQuota,
      errorStatus: searchRes.status,
    };
  }

  const searchData = (await searchRes.json()) as {
    places?: Array<{id?: string; displayName?: {text?: string}}>;
  };

  const candidates = searchData.places || [];
  const preferred =
    candidates.find((p) => p.displayName?.text?.toLowerCase().includes('pureflow')) ||
    candidates[0];

  if (!preferred?.id || !PLACE_ID_REGEX.test(preferred.id)) {
    return {errorStatus: 404};
  }

  resolvedPlaceIdCache = preferred.id;
  return {placeId: preferred.id};
}

async function fetchLiveGooglePlaceData(): Promise<PlaceFetchResult> {
  const {key: apiKey, isBrowserKeyFallback} = getServerGoogleApiKey();
  if (!apiKey) {
    return {
      httpStatus: 200,
      body: {
        status: 'unconfigured',
        quotaExceeded: false,
        message: 'Google Places integration is not configured yet.',
        listingUrl: OFFICIAL_LISTING_URL,
        place: null,
      },
    };
  }

  try {
    const resolved = await resolvePureFlowPlaceId(apiKey, isBrowserKeyFallback);
    if (!resolved.placeId) {
      return {
        httpStatus: resolved.quotaExceeded ? 429 : 200,
        body: {
          status: resolved.quotaExceeded ? 'quota_exceeded' : 'unavailable',
          quotaExceeded: Boolean(resolved.quotaExceeded),
          message: 'Google Business data is temporarily unavailable.',
          listingUrl: OFFICIAL_LISTING_URL,
          place: null,
        },
      };
    }

    const fieldMask = [
      'id',
      'displayName',
      'formattedAddress',
      'shortFormattedAddress',
      'location',
      'rating',
      'userRatingCount',
      'reviews',
      'photos',
      'googleMapsUri',
      'googleMapsLinks',
      'regularOpeningHours',
      'currentOpeningHours',
      'businessStatus',
      'nationalPhoneNumber',
      'internationalPhoneNumber',
    ].join(',');

    const detailsUrl = new URL(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(resolved.placeId)}`
    );
    detailsUrl.searchParams.set('languageCode', 'en');
    detailsUrl.searchParams.set('regionCode', 'IN');

    const detailsRes = await fetch(detailsUrl.toString(), {
      method: 'GET',
      headers: buildGooglePlacesHeaders(apiKey, isBrowserKeyFallback, fieldMask),
      signal: AbortSignal.timeout(8000),
    });

    if (!detailsRes.ok) {
      const errPayload = (await detailsRes.json().catch(() => ({}))) as {
        error?: {status?: string};
      };
      const isQuota =
        detailsRes.status === 429 || errPayload?.error?.status === 'RESOURCE_EXHAUSTED';

      if (detailsRes.status === 404 || detailsRes.status === 400) {
        resolvedPlaceIdCache = null;
      }

      return {
        httpStatus: isQuota ? 429 : 200,
        body: {
          status: isQuota ? 'quota_exceeded' : 'unavailable',
          quotaExceeded: isQuota,
          message: 'Unable to load Google Business details at this time.',
          listingUrl: OFFICIAL_LISTING_URL,
          place: null,
        },
      };
    }

    const raw = (await detailsRes.json()) as {
      id?: string;
      displayName?: {text?: string};
      formattedAddress?: string;
      shortFormattedAddress?: string;
      location?: {latitude?: number; longitude?: number};
      rating?: number;
      userRatingCount?: number;
      reviews?: RawGoogleReview[];
      photos?: RawGooglePhoto[];
      googleMapsUri?: string;
      googleMapsLinks?: {
        directionsUri?: string;
        placeUri?: string;
        writeAReviewUri?: string;
        reviewsUri?: string;
        photosUri?: string;
      };
      regularOpeningHours?: {weekdayDescriptions?: string[]; openNow?: boolean};
      currentOpeningHours?: {openNow?: boolean; weekdayDescriptions?: string[]};
      businessStatus?: string;
      nationalPhoneNumber?: string;
      internationalPhoneNumber?: string;
    };

    const placeId = raw.id && PLACE_ID_REGEX.test(raw.id) ? raw.id : resolved.placeId;
    resolvedPlaceIdCache = placeId;

    const photos = (raw.photos || [])
      .filter((p) => {
        const match = PHOTO_RESOURCE_REGEX.exec(p.name);
        return Boolean(match && match[1] === placeId);
      })
      .slice(0, 6)
      .map((photo, idx) => {
        const mediaProxyUrl = `/api/google-place/photo?name=${encodeURIComponent(photo.name)}&w=1200`;
        return {
          id: `gphoto-${idx}`,
          widthPx: photo.widthPx || 1200,
          heightPx: photo.heightPx || 900,
          thumbUrl: mediaProxyUrl,
          fullUrl: mediaProxyUrl,
          authorAttributions: (photo.authorAttributions || []).map((a) => ({
            displayName: a.displayName || 'Google Maps Contributor',
            uri: sanitizeSafeExternalUrl(a.uri),
            photoUri: sanitizeSafeExternalUrl(a.photoUri),
          })),
        };
      });

    const reviews = (raw.reviews || []).map((r, idx) => ({
      id: r.name || `greview-${idx}`,
      rating: typeof r.rating === 'number' ? Math.min(5, Math.max(1, r.rating)) : 5,
      text: r.text?.text || r.originalText?.text || '',
      relativePublishTimeDescription: r.relativePublishTimeDescription || '',
      publishTime: r.publishTime || '',
      authorName: r.authorAttribution?.displayName || 'Google Customer',
      authorUri: sanitizeSafeExternalUrl(r.authorAttribution?.uri),
      authorPhotoUri: sanitizeSafeExternalUrl(r.authorAttribution?.photoUri),
    }));

    const verifiedMapsUri = sanitizeSafeExternalUrl(raw.googleMapsUri) || OFFICIAL_LISTING_URL;

    return {
      httpStatus: 200,
      body: {
        status: 'ok',
        quotaExceeded: false,
        fetchedAt: new Date().toISOString(),
        listingUrl: OFFICIAL_LISTING_URL,
        place: {
          id: placeId,
          displayName: raw.displayName?.text || 'PureFlow Drain Cleaning & Pressure Washing',
          formattedAddress: raw.formattedAddress || null,
          shortFormattedAddress: raw.shortFormattedAddress || null,
          location:
            typeof raw.location?.latitude === 'number' &&
            typeof raw.location?.longitude === 'number'
              ? {lat: raw.location.latitude, lng: raw.location.longitude}
              : null,
          rating: typeof raw.rating === 'number' ? raw.rating : null,
          userRatingCount:
            typeof raw.userRatingCount === 'number' ? raw.userRatingCount : null,
          businessStatus: raw.businessStatus || null,
          openNow:
            typeof raw.currentOpeningHours?.openNow === 'boolean'
              ? raw.currentOpeningHours.openNow
              : typeof raw.regularOpeningHours?.openNow === 'boolean'
                ? raw.regularOpeningHours.openNow
                : null,
          weekdayDescriptions:
            raw.regularOpeningHours?.weekdayDescriptions ||
            raw.currentOpeningHours?.weekdayDescriptions ||
            [],
          phoneNumber: raw.internationalPhoneNumber || raw.nationalPhoneNumber || null,
          googleMapsUri: verifiedMapsUri,
          links: {
            placeUri:
              sanitizeSafeExternalUrl(raw.googleMapsLinks?.placeUri) || verifiedMapsUri,
            directionsUri:
              sanitizeSafeExternalUrl(raw.googleMapsLinks?.directionsUri) ||
              `https://www.google.com/maps/dir/?api=1&destination_place_id=${encodeURIComponent(placeId)}&destination=${encodeURIComponent('PureFlow Drain Cleaning & Pressure Washing')}`,
            reviewsUri:
              sanitizeSafeExternalUrl(raw.googleMapsLinks?.reviewsUri) || verifiedMapsUri,
            writeAReviewUri:
              sanitizeSafeExternalUrl(raw.googleMapsLinks?.writeAReviewUri) ||
              `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`,
            photosUri:
              sanitizeSafeExternalUrl(raw.googleMapsLinks?.photosUri) || verifiedMapsUri,
          },
          photos,
          reviews,
        },
      },
    };
  } catch {
    console.error('[PureFlow API] Failed to fetch Google Place details.');
    return {
      httpStatus: 200,
      body: {
        status: 'unavailable',
        quotaExceeded: false,
        message: 'Could not connect to Google Places service.',
        listingUrl: OFFICIAL_LISTING_URL,
        place: null,
      },
    };
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Hardened defense-in-depth HTTP security headers (iframe-compatible for preview)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'
    );
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
    if (IS_PRODUCTION || req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (IS_PRODUCTION) {
      res.setHeader(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' https://maps.googleapis.com https://maps.gstatic.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data: blob: https://*.googleusercontent.com https://*.gstatic.com https://maps.googleapis.com https://maps.gstatic.com",
          "connect-src 'self' https://maps.googleapis.com https://places.googleapis.com https://placewidgets.googleapis.com",
          "frame-src 'self' https://maps.google.com https://www.google.com",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self' https://wa.me",
        ].join('; ')
      );
    }
    next();
  });

  // Restrict /api/* routes to read-only GET/HEAD methods
  app.use('/api', (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      res.status(405).json({error: 'Method not allowed.'});
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({status: 'ok'});
  });

  // Live Google Business Place details, photos metadata, and reviews (server-side proxy)
  app.get('/api/google-place', apiRateLimiter, async (_req, res) => {
    try {
      if (!inFlightPlaceRequest) {
        inFlightPlaceRequest = fetchLiveGooglePlaceData().finally(() => {
          inFlightPlaceRequest = null;
        });
      }
      const result = await inFlightPlaceRequest;
      res.setHeader('Cache-Control', 'no-store');
      res.status(result.httpStatus).json(result.body);
    } catch {
      res.status(200).json({
        status: 'unavailable',
        quotaExceeded: false,
        message: 'Unexpected error while loading Google Business listing.',
        listingUrl: OFFICIAL_LISTING_URL,
        place: null,
      });
    }
  });

  // Secure Place Photo media proxy:
  // 1. Keeps Google API key strictly server-side
  // 2. Enforces photo resource format AND binds strictly to PureFlow's verified Place ID
  // 3. Verifies redirect target belongs to Google's HTTPS CDN host allowlist
  app.get('/api/google-place/photo', apiRateLimiter, async (req, res) => {
    const {key: apiKey, isBrowserKeyFallback} = getServerGoogleApiKey();
    if (!apiKey) {
      res.status(503).json({error: 'Google Places API key is not configured.'});
      return;
    }

    const rawName = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    const resourceMatch = PHOTO_RESOURCE_REGEX.exec(rawName);
    if (!resourceMatch) {
      res.status(400).json({error: 'Invalid photo resource identifier.'});
      return;
    }

    // Ensure PureFlow's Place ID is resolved so attackers cannot proxy photos for unrelated places
    if (!resolvedPlaceIdCache) {
      const resolved = await resolvePureFlowPlaceId(apiKey, isBrowserKeyFallback);
      if (!resolved.placeId) {
        res.status(resolved.quotaExceeded ? 429 : 503).json({
          error: 'Unable to verify business photo ownership.',
        });
        return;
      }
    }

    const requestedPlaceId = resourceMatch[1];
    if (requestedPlaceId !== resolvedPlaceIdCache) {
      res.status(403).json({error: 'Photo resource does not belong to PureFlow.'});
      return;
    }

    // Halt immediately if Google recently returned 429/403 on Place Photos (no retry storm)
    if (Date.now() < photoQuotaBackoffUntil) {
      res.setHeader('Retry-After', '60');
      res.status(429).json({error: 'Google Place photo quota temporarily reached.'});
      return;
    }

    const requestedWidth = Number(req.query.w);
    const maxWidthPx = Number.isFinite(requestedWidth)
      ? Math.min(1600, Math.max(240, Math.round(requestedWidth)))
      : 960;

    // Serialize outgoing Place Photo media requests so concurrent image loads do not trigger 429 throttling
    const runSerializedFetch = (): Promise<{status: number; safePhotoUri?: string}> => {
      const task = photoProxyQueue.then(async () => {
        if (Date.now() < photoQuotaBackoffUntil) {
          return {status: 429};
        }

        const mediaUrl = new URL(`https://places.googleapis.com/v1/${rawName}/media`);
        mediaUrl.searchParams.set('maxWidthPx', String(maxWidthPx));
        mediaUrl.searchParams.set('skipHttpRedirect', 'true');

        const response = await fetch(mediaUrl.toString(), {
          method: 'GET',
          headers: buildGooglePlacesHeaders(apiKey, isBrowserKeyFallback),
          signal: AbortSignal.timeout(8000),
        });

        if (!response.ok) {
          if (response.status === 429 || response.status === 403) {
            photoQuotaBackoffUntil = Date.now() + PHOTO_QUOTA_BACKOFF_MS;
            return {status: 429};
          }
          return {status: 502};
        }

        const payload = (await response.json()) as {photoUri?: string};
        const safePhotoUri = sanitizeGooglePhotoRedirectUrl(payload.photoUri);
        if (!safePhotoUri) {
          return {status: 502};
        }
        return {status: 302, safePhotoUri};
      });

      photoProxyQueue = task.then(
        () => undefined,
        () => undefined
      );
      return task;
    };

    try {
      const result = await runSerializedFetch();
      if (result.status === 302 && result.safePhotoUri) {
        res.setHeader('Cache-Control', 'private, max-age=300');
        res.redirect(302, result.safePhotoUri);
        return;
      }
      if (result.status === 429) {
        res.setHeader('Retry-After', '60');
      }
      res.status(result.status).json({
        error: 'Unable to load Google Place photo.',
      });
    } catch {
      res.status(502).json({error: 'Failed to retrieve Google Place photo.'});
    }
  });

  // Explicit 404 JSON for unmatched API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API endpoint not found.'});
  });

  // Hardened SEO routes (validated origin + XML escaping prevent Host/XML injection)
  app.get('/robots.txt', (req, res) => {
    const safeOrigin = resolveSafePublicOrigin(req);
    res
      .type('text/plain; charset=utf-8')
      .send(`User-agent: *\nAllow: /\n\nSitemap: ${safeOrigin}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const safeOrigin = escapeXml(resolveSafePublicOrigin(req));
    const today = new Date().toISOString().split('T')[0];
    res
      .type('application/xml; charset=utf-8')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url>\n` +
          `    <loc>${safeOrigin}/</loc>\n` +
          `    <lastmod>${today}</lastmod>\n` +
          `    <changefreq>weekly</changefreq>\n` +
          `    <priority>1.0</priority>\n` +
          `  </url>\n` +
          `</urlset>\n`
      );
  });

  if (!IS_PRODUCTION) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Prevent Vite's dev client from attempting a failing HMR WebSocket connection in middlewareMode
    // while keeping updateStyle, removeStyle, and createHotContext intact for dev CSS & modules.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (result?.code) {
          const patched = result.code.replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in Express middlewareMode */'
          );
          res.setHeader('Cache-Control', 'no-store');
          res.type('application/javascript; charset=utf-8').send(patched);
          return;
        }
      } catch {
        // Fall through to default Vite middleware
      }
      next();
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, {maxAge: '7d'}));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[PureFlow] Server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
