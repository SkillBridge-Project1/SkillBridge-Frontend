# SkillBridge Frontend Deployment Guide (Vercel)

## 1. Hosting Target & Build Settings
Configured via [vercel.json](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/vercel.json) and [package.json](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/package.json):
- **Platform:** Vercel (`Skill-Sharing-Frontend` repository)
- **Framework Preset:** `Vite`
- **Node.js Version:** `22.x` LTS (`engines.node`: `>=20.19.0 <25.0.0`, matching Vite 8 requirements)
- **Install Command:** `npm ci`
- **Build Command:** `npm run build` (`tsc -b && vite build`)
- **Output Directory:** `dist`

## 2. Routing, Caching & Security Headers (`vercel.json`)
- **SPA Rewrite:** All non-asset paths rewrite to `/index.html`, explicitly excluding `/assets/`, `/robots.txt`, `/sitemap.xml`, and `/favicon.svg` so direct navigation to nested routes (e.g., `/explore-skills`, `/skills/:id`, `/dashboard/matches`, `/admin/login`) resolves properly without breaking SEO files or hashed JS/CSS chunks.
- **Asset Caching:** `/assets/(.*)` receives `Cache-Control: public, max-age=31536000, immutable`; `/robots.txt` and `/sitemap.xml` receive `Cache-Control: public, max-age=0, must-revalidate`.
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Strict-Transport-Security: max-age=31536000; includeSubDomains`.

## 3. Required Vercel Environment Variables
Set these in **Vercel Project Settings -> Environment Variables** before deploying (never commit `.env` files):

| Variable | Description | Example / Placeholder |
| --- | --- | --- |
| `VITE_APP_NAME` | Application title fallback | `SkillBridge` |
| `VITE_API_BASE_URL` | HTTPS backend REST base URL | `https://<PRODUCTION_BACKEND_DOMAIN>/api/v1` |
| `VITE_SOCKET_URL` | HTTPS backend root URL for Socket.IO (`wss://`) | `https://<PRODUCTION_BACKEND_DOMAIN>` |
| `VITE_SITE_URL` | Canonical public frontend origin | `https://<PRODUCTION_FRONTEND_DOMAIN>` |

## 4. Production SEO Updates After Domain Assignment
1. Set `VITE_SITE_URL=https://<PRODUCTION_FRONTEND_DOMAIN>` in Vercel so [RouteSeoManager.tsx](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/components/shared/RouteSeoManager.tsx) emits full HTTPS canonical and `og:url` metadata on public routes while keeping `noindex, nofollow` on `/login`, `/register`, `/dashboard*`, and `/admin*`.
2. Update `<loc>` entries in [public/sitemap.xml](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/public/sitemap.xml) and `Sitemap:` in [public/robots.txt](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/public/robots.txt) with `https://<PRODUCTION_FRONTEND_DOMAIN>`.
3. **SPA SEO Limitation Note:** Client-rendered Vite SPAs rely on search crawlers executing JavaScript (such as Googlebot) for route-specific titles/descriptions. If social media link scrapers require per-route OG HTML tags before JS hydration, a future SSR/edge-meta enhancement would be needed.

## 5. Cross-Site Refresh Cookie Architecture Note
Default `*.vercel.app` and `*.onrender.com` origins are cross-site under browser Public Suffix List rules. Strict browsers (Safari ITP, Edge Strict Privacy, Incognito third-party cookie blocking) can block `SameSite=None` refresh cookies (`sb_refresh_token`) across separate apex domains. For maximum browser reliability, host under same-site custom subdomains (`app.<CUSTOM_DOMAIN>` + `api.<CUSTOM_DOMAIN>` with `COOKIE_DOMAIN=.<CUSTOM_DOMAIN>` and `COOKIE_SAME_SITE=lax`) or place API/cookie traffic behind a validated same-origin proxy.
