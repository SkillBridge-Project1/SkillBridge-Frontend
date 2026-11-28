# SkillBridge UI Design System (STEP 01)

## Visual Identity
- **Primary Brand Color:** Indigo (`#4F46E5` / `indigo-600`)
- **Secondary Accent:** Violet (`#7C3AED` / `violet-600`)
- **Surfaces:** Crisp White (`#FFFFFF`) alternating with Light Slate (`#F8FAFC` / `slate-50/70`)
- **Primary Text:** Dark Slate / Navy (`#0F172A` / `slate-900`)
- **Secondary Text:** Slate (`#475569` / `slate-600`)
- **Typography:** `Inter` sans-serif with tight display headings and readable 14px-16px body text

## Reusable UI Primitives (`src/components/ui/`)
- `Button`: Variants (`primary`, `secondary`, `outline`, `ghost`, `soft`) and sizes (`sm`, `md`, `lg`, `icon`)
- `Badge`: Semantic tags (`indigo` for Shared, `violet` for Needed, `slate` for Level, `amber` for Demo/Upcoming)
- `Card`: Consistent `rounded-2xl` surface with subtle border and elevation
- `Input` & `Select`: Accessible form controls with `indigo-600` focus rings
- `Skeleton`: Loading placeholders matching category and skill card geometry
- `Accordion`: Accessible Radix UI disclosure pattern for FAQs

## State Feedback Standards
- Every backend-connected view provides a loading skeleton, an explicit empty state, and a recoverable error state with retry action.
- Zero fake statistics, fake user counts, or fake ratings are rendered.
