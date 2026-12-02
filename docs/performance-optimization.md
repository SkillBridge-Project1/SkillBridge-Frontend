# SkillBridge Frontend Performance Optimization (STEP 11)

## 1. Baseline Bundle Audit (Pre-STEP 11)
Running `npm run build` prior to STEP 11 produced a single eager application script chunk alongside CSS:
- **Entry JS chunk (`index-BW7J5GV9.js`):** `1,195.30 kB` raw (`325.14 kB` gzip)
- **Modules transformed:** `2,679`
- **Vite build time:** `13.05s`
- **Key issues identified:**
  - All route components, dashboard charts, admin pages, and `Socket.IO` dependencies were statically or transitively coupled to the initial guest bundle.
  - `AnnouncementBanner.tsx` imported `useAdminQuery.ts`, pulling admin client hooks onto the public homepage (`/`).
  - React Query retried 4xx responses by default, and logout triggered a microtask race between `clearSession()` and `queryClient.removeQueries()`.

## 2. Implemented Optimizations

### A. Route & Feature Lazy Loading (`src/routes/AppRouter.tsx`, `src/providers/AppProviders.tsx`, `src/components/layout/Navbar.tsx`)
- Converted public pages, auth pages (`/login`, `/register`, `/admin/login`), `DashboardLayout`, all member dashboard pages, `AdminLayout`, and all admin console pages to `React.lazy` with `<Suspense>` skeletons.
- Wrapped `SocketProvider` inside `ConditionalSocketProvider` in [AppProviders.tsx](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/providers/AppProviders.tsx) so `socket.io-client` only loads when an authenticated `accessToken` exists.
- Lazy-loaded `NotificationBell` inside [Navbar.tsx](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/components/layout/Navbar.tsx) strictly when `user && accessToken` are truthy.

### B. Admin Bundle Decoupling (`src/features/platform/usePlatformQuery.ts`, `src/components/admin/AnnouncementBanner.tsx`)
- Created [usePlatformQuery.ts](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/features/platform/usePlatformQuery.ts) for public/member announcement queries and mark-read mutations.
- Updated [AnnouncementBanner.tsx](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/components/admin/AnnouncementBanner.tsx) to consume `usePlatformQuery.ts` instead of `useAdminQuery.ts`.

### C. Vite Vendor Chunking (`vite.config.ts`)
- Normalized Windows/POSIX module paths (`id.replace(/\\/g, '/')`) in `build.rollupOptions.output.manualChunks` so React core (`vendor-react`), client state/HTTP (`vendor-state`), and `socket.io-client` (`vendor-socket`) split cleanly.
- Kept form/validation libraries (`react-hook-form`, `@hookform/resolvers`, `zod`) out of manual entry chunks so they load only on form routes and are absent from `dist/index.html` `<link rel="modulepreload">` tags.

### D. Query Client & Auth Lifecycle Tuning (`src/lib/queryClient.ts`, `src/features/auth/useAuth.ts`)
- Configured `queryClient.ts` to skip retries on deterministic 4xx statuses (`400`, `401`, `403`, `404`, `409`, `422`, `429`), cap transient retries at `1`, and keep `mutations.retry = 0`.
- Updated `useLogoutMutation` in [useAuth.ts](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/features/auth/useAuth.ts) to call `queryClient.cancelQueries()` in `onMutate` and `flushSync(() => dispatch(clearSession()))` in `onSettled` prior to `removeQueries(...)`, eliminating spurious post-logout unauthenticated `401` refetches.

## 3. Verified Post-Optimization Measurements

### Build Output (`npm run build`)
- **Modules transformed:** `2,681`
- **Build duration:** `6.67s` (down from `13.05s`)
- **Initial Homepage HTML preloads (`dist/index.html`):** `index-gP3X1Yym.js` (`141.26 kB` / `41.65 kB` gzip), `vendor-react-vtY_G87u.js` (`257.85 kB` / `81.93 kB` gzip), `vendor-state-D20U4iRh.js` (`110.03 kB` / `38.02 kB` gzip), and `index-D_rDv0zu.css` (`70.92 kB` / `12.23 kB` gzip).
- **Deferred Chunks:** `schemas-*.js` (`123.52 kB` / `37.32 kB` gzip), `vendor-socket-*.js` (`41.13 kB` / `12.85 kB` gzip), `AdminLayout-*.js` (`13.15 kB`), and `useAdminQuery-*.js` (`14.30 kB`).

### Live Production Preview Metrics (`http://localhost:5173/`, Headless Chrome)
Measured on `vite preview` via Playwright Navigation/Paint/Resource Timing (`e2e-step11-verify.mjs`):
- **Homepage Compressed JS Transfer (`encodedJsKb`):** `190.12 kB` (vs `325.14 kB` pre-STEP-11 single bundle gzip, `-41.5%`)
- **Homepage Decoded JS (`decodedJsKb`):** `575.87 kB` (vs `1,195.30 kB` pre-STEP-11, `-51.8%`)
- **`loadedSocketChunk` (Guest):** `false`
- **`loadedAdminChunk` (Guest):** `false`
- **DOMContentLoaded / Load Event:** `683 ms` / `686 ms`
- **First Contentful Paint (`fcpMs`):** `2,092 ms`
