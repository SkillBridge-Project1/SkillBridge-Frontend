# SkillBridge Frontend SEO & Crawl Configuration (STEP 11)

## 1. Environment Configuration
- Added `VITE_SITE_URL` support in [env.ts](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/config/env.ts) (`SITE_URL`) and [`.env.example`](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/.env.example) defaulting cleanly to `window.location.origin` when omitted locally.

## 2. Static Crawl Directives & Sitemap
- Added [public/robots.txt](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/public/robots.txt):
  - Permits indexing of public landing and discovery routes.
  - Explicitly disallows `/dashboard`, `/admin`, `/login`, and `/register`.
- Added [public/sitemap.xml](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/public/sitemap.xml):
  - Lists public routes (`/`, `/explore-skills`, `/learning-videos`, `/how-it-works`, `/about`, `/contact`, `/privacy-policy`, `/terms`).
  - Excludes all private `/dashboard*` and `/admin*` routes.
- Updated [index.html](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/index.html) with base metadata, `<meta name="theme-color" content="#4f46e5" />`, Open Graph (`og:site_name`, `og:type`, `og:title`, `og:description`), `twitter:card`, Google Fonts preconnect, and Schema.org `WebSite` JSON-LD structured data.

## 3. Dynamic Per-Route Metadata (`RouteSeoManager.tsx`)
- Created [RouteSeoManager.tsx](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/components/shared/RouteSeoManager.tsx) and mounted it in `AppRouter.tsx` so client-side navigation updates:
  - `document.title` and `<meta name="description">` per public, auth, dashboard, and admin route.
  - `<link rel="canonical">` and Open Graph URL/title/description tags for public routes (`index, follow`).
  - `<meta name="robots" content="noindex, nofollow">` strictly on `/login`, `/register`, `/dashboard*`, `/admin*`, and unknown fallback routes.

## 4. Verification Results
Playwright verification against `vite preview` (`http://localhost:5173`) confirmed:
- `GET /robots.txt` -> HTTP `200`, contains `Disallow: /admin` and `Disallow: /dashboard`.
- `GET /sitemap.xml` -> HTTP `200`, omits `/dashboard` and `/admin`.
- `/` -> `robots="index, follow"`, non-empty description, and canonical link present.
- `/login`, `/dashboard`, and `/admin/login` -> `robots="noindex, nofollow"`.
