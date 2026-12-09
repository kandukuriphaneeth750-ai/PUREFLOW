# PureFlow Drain Cleaning & Pressure Washing — Hyderabad

A mobile-first, animated business website for **PureFlow Drain Cleaning & Pressure Washing** in Hyderabad, Telangana, India. Built with React, TypeScript, Tailwind CSS, Motion, GSAP ScrollTrigger, Express server-side Google Places API (New) integration, and `@vis.gl/react-google-maps`.

## Key Features

- **Cinematic Hero & Water Motion**: Parallax high-pressure water backdrop, subtle CSS water droplets and ripples, reduced-motion compliance, and direct WhatsApp quote CTA.
- **Interactive Service Catalog**: All 9 confirmed/suggested drain cleaning, hydro-jetting, pressure washing, and 24/7 emergency services with category filtering and service-specific WhatsApp enquiry links.
- **Live Google Places Integration (Official APIs Only)**:
  - Server-side proxy (`/api/google-place` and `/api/google-place/photo`) resolving PureFlow's verified Google Maps listing (`https://maps.app.goo.gl/kxk8De4voTZErYAA8?g_st=aw`) via Google Places API (New).
  - Live Google Business photo gallery with required contributor attributions, masonry layout, and touch/keyboard lightbox.
  - Live Google star rating, review count, and animated review carousel with direct links to read and leave Google reviews.
  - Interactive lazy-loaded Google Map (`@vis.gl/react-google-maps` + `AdvancedMarker`) centered on PureFlow's verified office location.
  - Graceful, transparent fallback states if API credentials or photos are unavailable—never fabricating reviews or project photographs.
- **Interactive Before-and-After Showcase**: Draggable, touch-friendly comparison slider with full-screen viewing modal (clearly labeled as an illustrative demo until owner-supplied project pairs are added in `src/data/business.ts`).
- **WhatsApp Enquiry Builder & Mobile Sticky Bar**: Form that composes a clean pre-filled WhatsApp message to `+91 91334 15851`, plus a mobile sticky contact bar (Call Now, WhatsApp, Directions) and floating WhatsApp button.
- **Local SEO**: Structured `HomeAndConstructionBusiness` JSON-LD using verified business info, Open Graph & Twitter cards, canonical links, `robots.txt`, and `sitemap.xml`.

## Environment Setup

Copy `.env.example` to `.env` and populate your Google Maps Platform credentials:

```bash
cp .env.example .env
```

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `GOOGLE_MAPS_API_KEY` | Server-only | Used by `server.ts` to call **Places API (New)** (`places:searchText`, `places/{placeId}`, and Place Photos). Restrict to **Places API (New)** and your server IP. |
| `VITE_GOOGLE_MAPS_API_KEY` | Browser | Used by `@vis.gl/react-google-maps` to render the interactive office map. Restrict to **Maps JavaScript API** and your authorized HTTP referrers (`https://yourdomain.com/*`). |
| `GOOGLE_PLACE_ID` | Server (Optional) | Verified Google Place ID for PureFlow. If omitted, the server resolves it automatically from the official listing URL. |
| `VITE_GOOGLE_MAPS_MAP_ID` | Browser (Optional) | Custom Google Cloud Map ID (defaults to `DEMO_MAP_ID` for `AdvancedMarker`). |
| `APP_URL` | Server | Your production domain (e.g. `https://pureflowhyderabad.com`) used for `robots.txt` and `sitemap.xml`. |

## Google Cloud API Configuration

1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create a billing-enabled project.
2. Enable **Maps JavaScript API** and **Places API (New)**.
3. Create two separate API keys under **APIs & Services → Credentials**:
   - **Browser key (`VITE_GOOGLE_MAPS_API_KEY`)**: Application restriction = **Websites (HTTP referrers)**; API restriction = **Maps JavaScript API**.
   - **Server key (`GOOGLE_MAPS_API_KEY`)**: Application restriction = **IP addresses** (or server-side secret manager); API restriction = **Places API (New)**.
4. See [Add restrictions to API keys](https://docs.cloud.google.com/api-keys/docs/add-restrictions-api-keys?utm_campaign=gmp_mcp_codeassist_v1_aistudio) for full security guidance.

## Adding Genuine Before-and-After Project Photos

When the business owner supplies genuine paired photographs:
1. Place optimized `.webp` or `.jpg` pairs in `public/projects/`.
2. Update `BEFORE_AFTER_CASES` in `src/data/business.ts` with `beforeImageUrl`, `afterImageUrl`, real project descriptions, and set `isIllustrativeDemo: false`.

## Local Development

```bash
npm install
npm run dev
```

The server runs on `http://localhost:3000`.

## Deploying to Vercel or Node Hosting

### Build & Run on Node / Cloud Run

```bash
npm run build
NODE_ENV=production npm start
```

### Deploying on Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it in [Vercel](https://vercel.com/new).
2. Add all variables from `.env.example` under **Project Settings → Environment Variables**.
3. If deploying as a serverless Vercel project, expose `GET /api/google-place` and `GET /api/google-place/photo` as Vercel Functions (`api/google-place.ts` and `api/google-place/photo.ts`) or deploy the full Express + Vite bundle on a Node runtime (Cloud Run, Railway, Render, or Fly.io).
4. **Custom Domain**: In Vercel **Project Settings → Domains**, add your custom domain (e.g., `pureflowhyderabad.com`), create the `A` / `CNAME` DNS records at your registrar, update `APP_URL` and `<link rel="canonical">` in `index.html`, and add your production domain to the HTTP referrer allowlist on `VITE_GOOGLE_MAPS_API_KEY`.
