# SkillBridge Frontend

Responsive React + TypeScript web application for **SkillBridge — Share Your Skills. Learn Something New.**

**Project Motto:** Learn Together, Grow Together.

## Technology Stack

- **Core:** React, TypeScript (strict mode), Vite
- **Styling & UI:** Tailwind CSS, Radix UI primitives (`shadcn/ui` patterns), Lucide React, Sonner
- **Routing & State:** React Router, Redux Toolkit, TanStack Query, Axios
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
- Modular frontend architecture (`app/`, `components/`, `features/`, `services/`, `pages/`, `routes/`, `providers/`)
- Complete 11-section responsive homepage
- Public pages: Explore Skills (search, category/type/level filtering, sorting, pagination), Skill Detail, How It Works, About, Contact, Privacy Policy, Terms & Conditions, upcoming Login/Register roadmap views, and custom 404 page
- Live TanStack Query + Axios integration with backend APIs, skeletons, empty states, and error retry states

See [`docs/development-roadmap.md`](./docs/development-roadmap.md) and [`docs/ui-design-system.md`](./docs/ui-design-system.md).
