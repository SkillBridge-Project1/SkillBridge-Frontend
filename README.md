# SkillBridge Frontend

Responsive React + TypeScript web application for **SkillBridge — Share Your Skills. Learn Something New.**

**Project Motto:** Learn Together, Grow Together.

## Technology Stack

- **Core:** React, TypeScript (strict mode), Vite
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives (`shadcn/ui` patterns), Lucide React, Sonner
- **Routing & State:** React Router, Redux Toolkit (in-memory auth session & UI state), TanStack Query, Axios (with single-flight token refresh interceptor)
- **Forms & Validation:** React Hook Form, Zod

## Repository

- GitHub: `https://github.com/juyel66/Skill-Sharing-Frontend.git`
- Default branch: `main`

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Verify `VITE_API_BASE_URL=http://localhost:5000/api/v1` matches your running backend.

## Installation & Commands

```bash
npm install
npm run dev        # Start Vite dev server at http://localhost:5173
npm run typecheck  # Strict TypeScript check
npm run lint       # Run ESLint
npm run build      # Typecheck + production Vite bundle
npm run preview    # Preview production bundle locally
```

## Current Development Status

**STEP 01 Completed:**
- Complete 11-section responsive homepage, Explore Skills, Skill Detail, and public information pages
- Live TanStack Query + Axios integration with backend Categories & Skills APIs

**STEP 02 Completed:**
- Real Login (`/login`) and Registration (`/register`) integrated with backend JWT + HttpOnly refresh cookie endpoints
- In-memory Redux access token management + automatic session restoration across page reloads
- Single-flight Axios 401 refresh interceptor with retry-once and auth failure cleanup
- Protected & Guest-only route guards (`ProtectedRoute`, `GuestOnlyRoute`)
- Dynamic authenticated Navbar with user avatar and profile dropdown
- Member Dashboard (`/dashboard`), My Profile (`/dashboard/profile`), Account Settings (`/dashboard/settings`), and Public Member Profile (`/users/:id`)

See [`docs/development-roadmap.md`](./docs/development-roadmap.md) and [`docs/ui-design-system.md`](./docs/ui-design-system.md).
