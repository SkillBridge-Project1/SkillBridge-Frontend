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

**STEP 01 Completed:** Complete 11-section responsive homepage, Explore Skills, Skill Detail, public information pages, and live Categories/Skills API integration.

**STEP 02 Completed:** Real Login (`/login`) and Registration (`/register`), in-memory Redux JWT + HttpOnly refresh bootstrap, Axios 401 refresh interceptor, dynamic Navbar, Member Dashboard (`/dashboard`), My Profile (`/dashboard/profile`), Settings (`/dashboard/settings`), and Public Profile (`/users/:id`).

**STEP 03 Completed:**
- My Skills management dashboard (`/dashboard/my-skills`) with live summary counts, type/status tabs, filters, status toggling, and archive confirmation dialog
- Multi-section Create Skill (`/dashboard/my-skills/create`) and Edit Skill (`/dashboard/my-skills/:id/edit`) pages reusing `SkillForm` with adaptive labels for `SHARED` vs `NEEDED` skills, tag chips, and learning objectives
- Upgraded Explore Skills (`/explore-skills`) with URL-synchronized debounced search, category/type/level/learning method filters, sorting, and pagination
- Upgraded Skill Details (`/skills/:id`) showing learning objectives, prerequisites, preferred learning method, estimated duration, owner actions, and related active skills
- Dashboard overview and Public Member Profile (`/users/:id`) displaying real active shared and needed skills

**STEP 04 Completed:**
- Reciprocal Skill Matches workspace (`/dashboard/matches`) with summary metrics (`Total Active Matches`, `Pending Your Decision`, `Mutually Accepted`), status tabs (`All Matches`, `New Matches`, `Accepted Matches`, `Dismissed`, `History`), debounced search/sorting, pagination, and rate-limited `Refresh Matches` trigger
- Detailed Match View (`/dashboard/matches/:id`) displaying why members matched, visual two-way `SkillExchangePreview` (`You Teach` / `You Learn`), participant decision indicators, peer profile preview, and Accept / Dismiss actions
- Persistent Notification Center: `NotificationBell` and `NotificationDropdown` in `Navbar` and `DashboardLayout` header, plus full Notifications page (`/dashboard/notifications`) with All / Unread tabs, type filter, mark-read, mark-all-read, delete, and deep-linking to matched pairs
- Foreground notification polling (`25s` interval when logged in and tab visible, window focus refetch, disabled when logged out, with match/notification TanStack Query caches cleared on auth changes and invalidated on skill mutations; prepared for Socket.IO upgrade in STEP 07)
- Dashboard Overview integration showing live match & notification metrics and `Find My Matches` CTA on the homepage (`SkillExchangeSection`)

See [`docs/development-roadmap.md`](./docs/development-roadmap.md) and [`docs/ui-design-system.md`](./docs/ui-design-system.md).
