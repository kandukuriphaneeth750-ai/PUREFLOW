import type {IncomingMessage, ServerResponse} from 'node:http';
import {
  checkRateLimit,
  fetchGooglePlacePhotoRedirect,
} from '../../lib/googlePlacesService.js';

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
    sendJson(res, 429, {error: 'Too many requests. Please try again in a moment.'});
    return;
  }

  const parsedUrl = new URL(req.url || '/', 'https://localhost');
  const rawName = parsedUrl.searchParams.get('name') || '';
  const requestedWidth = Number(parsedUrl.searchParams.get('w'));

  const result = await fetchGooglePlacePhotoRedirect(rawName, requestedWidth);

  if (result.httpStatus === 302 && result.redirectUrl) {
    res.statusCode = 302;
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('Location', result.redirectUrl);
    res.end();
    return;
  }

  if (result.retryAfterSeconds) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  sendJson(res, result.httpStatus, {error: result.error || 'Unable to load Google Place photo.'});
}
