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

See [`docs/development-roadmap.md`](./docs/development-roadmap.md) and [`docs/ui-design-system.md`](./docs/ui-design-system.md).
