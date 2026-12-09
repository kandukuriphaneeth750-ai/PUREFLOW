import {useCallback, useEffect, useRef, useState} from 'react';
import {BUSINESS_INFO} from '../data/business';
import type {GooglePlaceApiResponse} from '../types/googlePlace';

// Shared in-flight promise across StrictMode double-mounts to prevent duplicate Places API calls
let sharedInFlightPromise: Promise<GooglePlaceApiResponse> | null = null;
let lastResolvedPayload: GooglePlaceApiResponse | null = null;
let lastFailedStatus: number | null = null;

function isStaticPagesEnvironment(): boolean {
  if (import.meta.env.VITE_STATIC_HOST === 'true') return true;
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io')) {
    return true;
  }
  return false;
}

async function requestGooglePlace(force = false): Promise<GooglePlaceApiResponse> {
  if (isStaticPagesEnvironment()) {
    return {
      status: 'unconfigured',
      quotaExceeded: false,
      message: 'Live Google Places API sync requires a Node/Express server host.',
      listingUrl: BUSINESS_INFO.googleMapsListingUrl,
      place: null,
    };
  }

  if (!force && lastResolvedPayload) {
    return lastResolvedPayload;
  }

  // Never auto-retry after 429 / 403 / 400 unless user explicitly triggers manual refresh
  if (!force && lastFailedStatus && [400, 403, 429].includes(lastFailedStatus)) {
    return {
      status: lastFailedStatus === 429 ? 'quota_exceeded' : 'unavailable',
      quotaExceeded: lastFailedStatus === 429,
      message: 'Google Business data is currently unavailable.',
      listingUrl: BUSINESS_INFO.googleMapsListingUrl,
      place: null,
    };
  }

  if (!sharedInFlightPromise) {
    sharedInFlightPromise = fetch('/api/google-place', {
      method: 'GET',
      headers: {Accept: 'application/json'},
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as GooglePlaceApiResponse | null;
        if (res.status === 429 || json?.quotaExceeded) {
          lastFailedStatus = 429;
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        } else if (!res.ok) {
          lastFailedStatus = res.status;
        } else {
          lastFailedStatus = null;
        }

        const payload: GooglePlaceApiResponse = json || {
          status: res.status === 429 ? 'quota_exceeded' : 'unavailable',
          quotaExceeded: res.status === 429,
          message: 'Unable to load Google Business listing data.',
          listingUrl: BUSINESS_INFO.googleMapsListingUrl,
          place: null,
        };

        if (payload.status === 'ok' && payload.place) {
          lastResolvedPayload = payload;
        }
        return payload;
      })
      .catch(() => ({
        status: 'unavailable' as const,
        quotaExceeded: false,
        message: 'Network error while connecting to Google Places service.',
        listingUrl: BUSINESS_INFO.googleMapsListingUrl,
        place: null,
      }))
      .finally(() => {
        sharedInFlightPromise = null;
      });
  }

  return sharedInFlightPromise;
}

export function useGooglePlace() {
  const [data, setData] = useState<GooglePlaceApiResponse | null>(lastResolvedPayload);
  const [isLoading, setIsLoading] = useState<boolean>(!lastResolvedPayload);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    if (!lastResolvedPayload) {
      setIsLoading(true);
      void requestGooglePlace(false).then((payload) => {
        if (!cancelled && mountedRef.current) {
          setData(payload);
          setIsLoading(false);
        }
      });
    }

    return () => {
      cancelled = true;
      mountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    lastFailedStatus = null;
    const payload = await requestGooglePlace(true);
    if (mountedRef.current) {
      setData(payload);
      setIsLoading(false);
    }
  }, []);

  return {
    data,
    place: data?.place ?? null,
    isLoading,
    status: data?.status ?? (isLoading ? 'loading' : 'unavailable'),
    refresh,
  };
}
