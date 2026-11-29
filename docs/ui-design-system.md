# SkillBridge UI Design System (STEP 01 – STEP 06)

## Visual Identity
- **Primary Brand Color:** Indigo (`#4F46E5` / `indigo-600`)
- **Secondary Accent:** Violet (`#7C3AED` / `violet-600`)
- **Surfaces:** Crisp White (`#FFFFFF`) alternating with Light Slate (`#F8FAFC` / `slate-50/70`)
- **Primary Text:** Dark Slate / Navy (`#0F172A` / `slate-900`)
- **Secondary Text:** Slate (`#475569` / `slate-600`)
- **Typography:** `Inter` sans-serif with tight display headings and readable 14px-16px body text

## Reusable UI Primitives (`src/components/ui/`)
- `Button`: Variants (`primary`, `secondary`, `outline`, `ghost`, `soft`) and sizes (`sm`, `md`, `lg`, `icon`)
- `Badge`: Semantic tags (`indigo` for Shared/Active, `violet` for Needed, `emerald` for Earned/Completed, `rose` for Spent/Rejected, `amber` for Held/Disputed, `slate` for Level/Upcoming)
- `Card`: Consistent `rounded-2xl` surface with subtle border and elevation
- `Input`, `Select`, `Label` & `Textarea`: Accessible form controls with `indigo-600` focus rings
- `Skeleton`: Loading placeholders matching card, table, and chart geometry
- `Accordion`: Accessible Radix UI disclosure pattern for FAQs

## Dashboard & Analytics Architecture (`src/components/dashboard/`)
- **Collapsible Shell:** `DashboardLayout` groups routes under Overview, Skill Management, Learning Management, Account & Credits, and clearly non-interactive Upcoming Features (`Messages`, `Sessions`, `Learning Videos`), paired with desktop collapse toggle, mobile drawer, dynamic page header/breadcrumb, live credit pill, `NotificationBell`, and user account menu.
- **Responsive Accessible SVG Charts:** `LearningActivityChart`, `TeachingActivityChart`, `CreditActivityChart`, `RequestStatusChart` (donut), and `SkillCategoryChart` (horizontal stacked bars) built on `ChartCardFrame` with loading skeletons, explicit empty states, keyboard/hover tooltips, and zero fake data.
- **Progress & Recommendations:** `LearningProgress` maps real lifecycle stage + participant confirmation timestamps without fabricated completion percentages; `ProfileCompletionCard` tracks weighted completion milestones; `RecommendedSkills` displays rule-based explanations.

## State Feedback Standards
- Every backend-connected view provides a loading skeleton, an explicit empty state, and a recoverable error state with retry action.
- Zero fake statistics, fake user counts, or fake ratings are rendered.
