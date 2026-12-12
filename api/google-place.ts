import type {IncomingMessage, ServerResponse} from 'node:http';
import {
  OFFICIAL_LISTING_URL,
  checkRateLimit,
  getGooglePlacePayload,
} from '../lib/googlePlacesService.js';

function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, {error: 'Method not allowed.'});
    return;
  }

  if (!checkRateLimit(getClientIp(req))) {
    res.setHeader('Retry-After', '60');
    sendJson(res, 429, {
      status: 'rate_limited',
      quotaExceeded: false,
      message: 'Too many requests. Please try again in a moment.',
      listingUrl: OFFICIAL_LISTING_URL,
    });
    return;
  }

  try {
    const result = await getGooglePlacePayload();
    sendJson(res, result.httpStatus, result.body);
  } catch {
    sendJson(res, 200, {
      status: 'unavailable',
      quotaExceeded: false,
      message: 'Unexpected error while loading Google Business listing.',
      listingUrl: OFFICIAL_LISTING_URL,
      place: null,
    });
  }
}
