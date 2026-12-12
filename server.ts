import dotenv from 'dotenv';
import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  DEFAULT_CANONICAL_ORIGIN,
  OFFICIAL_LISTING_URL,
  SAFE_HOST_REGEX,
  checkRateLimit,
  escapeXml,
  fetchGooglePlacePhotoRedirect,
  getGooglePlacePayload,
} from './lib/googlePlacesService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(key)) {
    res.setHeader('Retry-After', '60');
    res.status(429).json({
      status: 'rate_limited',
      quotaExceeded: false,
      message: 'Too many requests. Please try again in a moment.',
      listingUrl: OFFICIAL_LISTING_URL,
    });
    return;
  }
  next();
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
      const result = await getGooglePlacePayload();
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
    const rawName = typeof req.query.name === 'string' ? req.query.name : '';
    const requestedWidth = Number(req.query.w);
    const result = await fetchGooglePlacePhotoRedirect(rawName, requestedWidth);

    if (result.httpStatus === 302 && result.redirectUrl) {
      res.setHeader('Cache-Control', 'private, max-age=300');
      res.redirect(302, result.redirectUrl);
      return;
    }

    if (result.retryAfterSeconds) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
    }
    res.status(result.httpStatus).json({
      error: result.error || 'Unable to load Google Place photo.',
    });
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
