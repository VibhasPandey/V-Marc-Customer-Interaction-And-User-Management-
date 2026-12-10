# CISM — UI / Design System Handoff

This document is a **complete, self-contained handoff package** for visually redesigning the
Customer Interaction and Service Management (CISM) frontend. It contains:

1. The stack, design tokens, layout anatomy, and breakpoints that govern the current UI.
2. An inventory of **every file that directly handles UI, styling, theming, colour, typography,
   or on-page structure**.
3. The **full current source** of every UI file, in the appendix, so a redesign can return
   complete drop-in replacements.

> **Instruction for the design assistant receiving this file:** produce **complete, fully
> rewritten files** (not diffs, not snippets). Keep every exported component name, prop name,
> prop type, DOM `id`, `aria-*` relationship, button/control behaviour, and data dependency
> exactly as it is. This is a **visual redesign only** — do not change form state, validation,
> routing, repositories, or business logic. Preserve both light and dark themes and all
> responsive behaviour. Use the existing tokens where possible, or extend them in
> `src/index.css`.

**Contents**

1. Product and screen map
2. Stack and styling architecture
3. Design tokens (palette, typography, shape, dimensions)
4. File inventory (theme, shell, shared components, forms, UI kit, structural config)
5. Redesign brief and expected response format
6. Appendix — full source of every UI file (44 files)

---

## 1. Product and screen map

| Screen | Route | File | Current look |
| --- | --- | --- | --- |
| Workspace entry / login | `/` (any unknown route) | `src/screens/EntryPage.tsx` | Centered hero, dotted radial background, glass card, department select |
| Dashboard | `/dashboard` | `src/screens/DashboardPage.tsx` | Fixed header + collapsible sidebar, 4 KPI cards, 48-hour banner, 3-column kanban |
| New / edit request | `/requests/new`, `/requests/:id` | `src/screens/RequestPage.tsx` → `src/components/forms/RequestForm.tsx` | Numbered form cards, information strip, sticky action bar |
| Help Desk request | `/help-desk/new` | `src/components/forms/HelpDeskForm.tsx` | Two-column form (main cards + summary sidebar) |
| Masters / admin | `/masters` | `src/screens/MastersPage.tsx` | Master area cards, field cards, sticky option manager panel |

Shell elements used by every workspace screen:
`src/components/WorkspaceHeader.tsx` (64 px fixed top bar) and
`src/components/WorkspaceSidebar.tsx` (300 px expanded / 56 px collapsed rail, drawer below 1200 px).

---

## 2. Stack and styling architecture

- **Framework:** Next.js 16 App Router (`src/app/layout.tsx`, `src/app/[[...slug]]/page.tsx`),
  React 19, TypeScript, client-side routing shim (`src/routes/index.tsx`, `src/hooks/usePathNavigation.ts`).
- **CSS:** Tailwind CSS v4, CSS-first config. There is **no `tailwind.config.js`** — all theme
  configuration lives in `src/index.css` (`@theme inline`, `:root`, `.dark`).
- **Imports in `src/index.css`:** `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`,
  `@fontsource-variable/geist`.
- **UI kit:** shadcn-style primitives in `src/components/ui/*` built on `radix-ui`,
  `class-variance-authority`, and the `cn` helper (`src/lib/utils.ts`, re-exported from `cn`).
- **Icons:** `lucide-react` throughout, sized with `size-*` utilities.
- **Class composition:** `src/config/requestFormStyles.ts` exports `cx()` and the shared
  `controlBase`, `areaBase`, `selectBase`, `enter`, `reveal`, `pageGutter`, `span2`, `spanAll`
  class strings. Most form styling flows through these constants.
- **Theming:** light is the default. `useTheme` toggles the `dark` class on `<html>`; there is
  no persistence. `index.css` defines `@custom-variant dark (&:is(.dark *))`.
- **Animation:** `animate-in` / `fade-in` / `slide-in-from-*` from `tw-animate-css`, always with
  `motion-reduce:animate-none` or `motion-reduce:transition-none`.
- **Responsive strategy:** mixed breakpoints: Tailwind `sm/md/lg/xl` plus arbitrary
  `min-[720px]`, `min-[900px]`, `min-[1200px]`, `min-[1500px]`, and **container queries**
  (`.request-fields-grid` at 520 px and 800 px inside `FormCard`).

---

## 3. Design tokens

### 3.1 Custom `qm-*` palette (the product palette)

All are mapped into Tailwind via `--color-qm-*` in the `@theme inline` block, so they are used as
`bg-qm-page`, `text-qm-muted`, `border-qm-border`, `ring-qm-blue`, `bg-qm-blue/10`, etc.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--qm-text` | `#17243B` | `#E6ECF7` | Primary text |
| `--qm-muted` | `#68758B` | `#93A1B8` | Secondary text / labels |
| `--qm-page` | `#F4F7FC` | `#0B1220` | App background |
| `--qm-card` | `#FFFFFF` | `#111A2B` | Cards, header, sidebar |
| `--qm-border` | `#DCE5F1` | `#223049` | Borders / dividers |
| `--qm-input` | `#D8E0EB` | `#2B3A55` | Input borders |
| `--qm-placeholder` | `#9AA6B6` | `#5F6E86` | Placeholders / empty icons |
| `--qm-blue` | `#2864E8` | `#5B8DF5` | Primary action, focus ring, active nav |
| `--qm-blue-tint` | `#EDF4FF` | `#15223D` | Selected / hover surfaces |
| `--qm-green` | `#16A36A` | `#1FB87B` | Success, "Open" column dot, logo accents |
| `--qm-green-tint` | `#EAF8F1` | `#0F2A22` | Success surfaces |
| `--qm-violet` | `#8055DC` | `#A78BFA` | Selected toggles, category chips |
| `--qm-violet-tint` | `#F3EFFF` | `#221A3D` | Violet surfaces |
| `--qm-amber` | `#D88A1D` | `#F5B04C` | Warnings, 48-hour follow-up |
| `--qm-amber-tint` | `#FFF6E8` | `#2B2112` | Warning surfaces |
| `--qm-slate` | `#64748B` | `#94A3B8` | Information strip, neutral accents |
| `--qm-slate-tint` | `#F1F4F8` | `#1A2231` | Slate surfaces |
| `--qm-error` | `#D93036` | `#F0686C` | Validation errors / required asterisk |
| `--qm-success` | `#168557` | `#34D399` | Completed checklist icons |

### 3.2 shadcn base tokens (`:root` / `.dark`)

- `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`,
  `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1..5`, `--sidebar-*`.
- Light `--primary` is green `oklch(0.723 0.219 149.579)`; dark `--primary` is
  `oklch(0.792 0.209 151.711)`. `--ring` is intentionally `var(--qm-blue)`.
- `--radius: 0.625rem` (10 px), with derived radii:
  `sm 0.6×`, `md 0.8×`, `lg 1×`, `xl 1.4×`, `2xl 1.8×`, `3xl 2.2×`, `4xl 2.6×`.

### 3.3 Typography

- Single family: **Geist Variable** (`'Geist Variable', sans-serif`), loaded by
  `@fontsource-variable/geist` from `index.css`.
- `--font-heading` aliases `--font-sans`; `html` applies `font-sans`.
- Observed scale: page titles 22–30 px (`text-2xl`/`text-3xl`/`text-[26px]`/`text-[30px]`,
  `font-semibold`, `tracking-tight`); card titles 13–14 px (`text-sm font-bold`); body 12–14 px;
  micro labels 10–11 px (`text-[10px]`/`text-[11px]`, often
  `font-semibold uppercase tracking-[0.12em]`); KPI numbers `text-3xl font-semibold`.
- Entry hero is the only display type: `text-4xl sm:text-5xl font-semibold tracking-tight`.

### 3.4 Shape, spacing, elevation, motion

- Radius vocabulary: cards/panels `rounded-xl` (12 px) in forms, `rounded-2xl` (16 px) and
  `rounded-[20px]` on dashboard/entry, controls `rounded-lg`, pills `rounded-full`,
  header/sidebar buttons `rounded-lg`, entry card/select/button `rounded-2xl`/`rounded-[20px]`.
- Spacing: page gutters `px-4 min-[720px]:px-8 min-[1200px]:px-9` (forms) and
  `px-4 sm:px-6 lg:px-8` (dashboard/masters); card padding `p-4`–`p-6`; grid gaps 3–5.
- Elevation is deliberately flat: `shadow-[0_1px_2px_rgba(23,36,59,0.05)]` on form cards,
  `shadow-sm` on active master cards, `shadow-md`/`lg` on popovers, drawer, toasts. Dark mode
  removes soft card shadows (`dark:shadow-none`).
- Focus: `focus-visible:ring-2`/`ring-[3px]` in `qm-blue` at 20–50 % opacity; inputs use
  `focus-visible:border-qm-blue/60`.
- Motion: `duration-300`/`500`, `slide-in-from-bottom-2` (page enter), `slide-in-from-top-1`
  (revealed category details), `transition-[margin]` for sidebar-driven layout, and
  `motion-reduce:*` guards everywhere.

### 3.5 Layout dimensions

| Element | Value |
| --- | --- |
| Workspace header | height 64 px (`h-16`), fixed, `z-40`, `border-b` |
| Header search | max 420 px, centered, `w-[min(420px,38vw)]` at ≥720 px, pill shape |
| Sidebar | fixed below header; width 300 px expanded, 56 px collapsed rail; drawer 300 px below 1200 px |
| Sidebar breakpoint | `wide` at ≥1200 px, `expanded` at ≥1500 px |
| Main content offset | `marginLeft: wide ? menuWidth : 0` with 300 ms transition |
| Dashboard / Masters max width | 1600 px |
| Request form max width | 1500 px action bar, fluid page body |
| Form grids | 1 col → 2 cols ≥720 px → 3 cols ≥1200 px; `FormCard` fields: 1 → 2 ≥520 px → 3 ≥800 px (container query) |
| Help Desk layout | single column, 2 cols (`1fr / 285px`) ≥1200 px |
| Masters layout | 1 → 2 (md) → 3 (xl); option manager split at xl |
| Sticky offsets | information strip scroll margin 6rem / 24; sidebar sticky top 20 |

---

## 4. File inventory (UI-relevant)

### 4.1 Theme, global styles, fonts

| File | Why it matters |
| --- | --- |
| `src/index.css` | **Single source of truth** for Tailwind v4 imports, font, `qm-*` tokens, shadcn tokens, light/dark palettes, base layer, container-query form grid rules. |
| `src/app/layout.tsx` | Root HTML/body wrapper, imports `index.css`, metadata, favicon, viewport. |
| `src/app/[[...slug]]/page.tsx` | Client-only mount of the app shell. |
| `src/App.css` | Empty legacy stylesheet (not imported by the Next app). |
| `src/hooks/useTheme.ts` | Light/dark toggle; applies `.dark` to `<html>`. |

### 4.2 Page shell, navigation and layout

| File | Why it matters |
| --- | --- |
| `src/App.tsx` | Re-exports the route tree. |
| `src/routes/index.tsx` | Page composition, route → screen mapping, global "request created" toast styling. |
| `src/config/routes.ts` | Route constants used by the shell. |
| `src/screens/EntryPage.tsx` | Entry hero, background gradients, department card. |
| `src/screens/DashboardPage.tsx` | Dashboard layout, KPIs, banner, toolbar, kanban columns and request cards. |
| `src/screens/RequestPage.tsx` | Request page shell, breadcrumb/heading, header search override, toast. |
| `src/screens/MastersPage.tsx` | Admin layout, master cards, field lists, option manager panel. |
| `src/components/WorkspaceHeader.tsx` | Fixed top bar, logo, search, notifications, user pill, theme toggle. |
| `src/components/WorkspaceSidebar.tsx` | Collapsible rail/drawer, nav items, count badges, logout, edge tab. |
| `src/components/BackButton.tsx` | Shared header back control. |
| `src/hooks/useWorkspaceSidebar.ts` | Breakpoints and widths that drive sidebar layout. |

### 4.3 Shared visual components

| File | Why it matters |
| --- | --- |
| `src/components/FormCard.tsx` | The numbered form card: accent strip, gradient header, icon tile, number badge, field grid. Six accent variants (`blue`, `green`, `violet`, `amber`, `slate`, `pink`). |
| `src/config/requestFormStyles.ts` | Shared class strings for controls, page gutters, animation, spans, a11y helper. |
| `src/components/forms/RequestSidebar.tsx` | Progress card, checklist card, tip card; compact progress and inline checklist variants. |
| `src/components/forms/RequestInformationBand.tsx` | Information strip above the request form (slate left border, static values + editable fields + progress). |
| `src/components/forms/FormActionBar.tsx` | Sticky bottom action bar (cancel / reset / submit). |

### 4.4 Form rendering and field primitives

| File | Why it matters |
| --- | --- |
| `src/components/forms/RequestForm.tsx` | Complaint request form page layout and card grid. |
| `src/components/forms/HelpDeskForm.tsx` | Help Desk form page layout, two-column structure. |
| `src/components/forms/SectionRenderer.tsx` | Renders a config section through `FormCard`, including injected slots. |
| `src/components/forms/FieldRenderer.tsx` | Maps field definitions to field primitives; applies span classes. |
| `src/components/forms/requestFormFields.tsx` | `Field` wrapper, `TextField`, `AreaField`, `SelectField`, `PhoneField`; label, required asterisk, error text, +91 prefix. |
| `src/components/forms/GemQuantityField.tsx` | Grouped quantity + unit control. |
| `src/components/forms/FormContext.tsx` | Form context provider (no styling; keeps structure working). |
| `src/components/forms/ComplaintCallerLocationCards.tsx` | Renders card 1 full width. |
| `src/components/forms/ComplaintCommonCards.tsx` | Renders card 2 (request type) with nature/category pickers. |
| `src/components/forms/ComplaintCategoryDetails.tsx` | Renders category-specific cards with reveal animation. |
| `src/components/forms/ComplaintRoutingCard.tsx` | Renders the routing card full width. |
| `src/components/forms/complaintCardSlots.tsx` | Nature toggle, category buttons, contact-history notice, marketing notice, tip, required-fields footer. |
| `src/components/forms/categoryDetailsSlots.tsx` | Request-path toggle group. |

### 4.5 UI primitives (shadcn style)

| File | Why it matters |
| --- | --- |
| `src/components/ui/button.tsx` | `cva` variants (`default`, `outline`, `secondary`, `ghost`, `destructive`, `link`) and sizes (`xs`…`icon-lg`). |
| `src/components/ui/card.tsx` | Card, header, title, description, action, content, footer primitives. |
| `src/components/ui/input.tsx` | Base input styling. |
| `src/components/ui/label.tsx` | Radix label styling. |
| `src/components/ui/select.tsx` | Radix select trigger/content/item styling and animations. |
| `src/components/ui/textarea.tsx` | Base textarea styling. |

### 4.6 Structural configuration (drives page composition, not styling)

These files determine **which cards appear, in what order, with which accent and icon**, and
which slots are injected. Redesign the presentation in `FormCard` / `SectionRenderer`, not the
field logic here.

| File | Why it matters |
| --- | --- |
| `src/config/forms/types.ts` | `SectionDef`, `FieldDef`, `SectionAccent`, slot names; the shape of every card. |
| `src/config/forms/complaint.ts` | Complaint cards: Request type (2, violet), Routing & follow-up (3/4/5, slate). |
| `src/config/forms/callerLocation.ts` | Complaint card 1: Caller details (blue); `contactHistory` slot placement. |
| `src/config/forms/requestInformation.ts` | Fields shown in the information strip. |
| `src/config/forms/categories/index.ts` | Category registry order and routing defaults. |
| `src/config/forms/categories/fmeg.ts` | FMEG sections: Request details (green), Service coordination & follow-up (slate). |
| `src/config/forms/categories/verticals.ts` | Verticals: Request details (green), Service coordination & follow-up (slate). |
| `src/config/forms/categories/coupon.ts` | Coupon: Request details (blue). |
| `src/config/forms/categories/enquiry.ts` | Enquiry: Request details (blue). |
| `src/config/forms/categories/gem.ts` | GEM: Request details (blue). |
| `src/config/forms/categories/mvcc.ts` | MVCC: Request details (blue). |
| `src/config/forms/categories/marcomm.ts` | Marcomm: Request details (blue). |
| `src/config/forms/categories/other.ts` | Other: Request details (blue). |
| `src/config/forms/categories/creditNote.ts` | Credit Note: Request details (pink). |
| `src/config/forms/categories/shared.ts` | Shared conditional field lists reused by FMEG/Verticals; no styles. |
| `src/data/demoRequests.ts` | Demo rows + `columns` array whose `color` strings set the kanban status dots. |

### 4.7 Supporting files referenced by UI (no styling)

`src/hooks/usePathNavigation.ts`, `src/hooks/useRequests.ts`, `src/hooks/useRequestFormState.ts`,
`src/hooks/useRequestFormProgress.ts`, `src/hooks/useRequestFormContext.ts`,
`src/hooks/useHelpDeskFormState.ts`, `src/hooks/useMasterOptions.tsx`,
`src/hooks/useCreatedRequestNotice.ts`, `src/lib/requestForm*`, `src/lib/constants.ts`,
`src/lib/formUtils.ts`, `src/data/inMemoryRequestRepository.ts`, `src/data/masterOptionSeeds.ts`,
`src/config/indiaLocations.ts`, `src/config/helpDesk.ts`, `src/types/*`, `src/main.tsx`,
`src/doc/*`, `tests/*`, `scripts/*`. They must keep working but generally do not need redesign.

Assets used by the UI: `src/assets/v-marc-india-ltd--600.png` (header/entry logo),
`public/v-marc-logo.png` (favicon), `public/favicon.svg`, `src/assets/hero.png` (unused).

---

## 5. Redesign brief

Use this section as the acceptance criteria for the new UI.

### Must preserve

- All exported names and prop signatures in every file (imports elsewhere depend on them).
- All `id` attributes used by tests and label `htmlFor` links (`nature`, `category`, `contactNumber`,
  `gemQuantity`, `gemQuantityUnit`, `new-master-option`, form field ids, etc.).
- All `aria-*` attributes, roles, `sr-only` text, focus-visible rings, and keyboard handlers.
- Light **and** dark themes; both must be fully styled.
- Responsive behaviour: desktop rail, drawer below 1200 px, form grids 1/2/3 columns,
  sticky action bar, sticky sidebars.
- `motion-reduce` guards on every animation/transition.
- Existing tokens or add new tokens to `index.css`; do not hardcode one-off hex values in
  components unless they are theme-neutral.

### Visual goals

- A cohesive, modern enterprise look: clear hierarchy, generous but disciplined spacing,
  consistent 8/12/16/20/24 px rhythm, one primary accent (`qm-blue`) with semantic accents
  (green success, amber warning, violet selection, slate info), and calmer borders.
- Consistent radius and elevation scale across dashboard, forms, and masters.
- Stronger information hierarchy in cards: title, supporting description, badge/number, content.
- Both themes polished: no pure-black text on pure-white-only assumptions; check `dark:` variants
  for every surface, border, tint, shadow, and hover state.
- Accessible contrast (WCAG AA for body text), visible focus states, 44 px minimum touch targets
  on mobile.

### Expected response format

Return one section per changed file:

```text
### FILE: src/index.css
<complete file contents in a code block>

### FILE: src/screens/DashboardPage.tsx
<complete file contents in a code block>
```

Do not omit unchanged lines, do not return `...`, and do not rename files. If a token change is
needed, include the full updated `src/index.css`. If a component needs a new subcomponent, add it
inside the same file so the copy-paste set stays complete.

---

# Appendix — Full source of every UI file

The sections below contain the current, complete contents of every visual file listed in
§4.1–§4.5, plus the core structural definitions that drive the request form's card composition
(`requestInformation.ts`, `types.ts`, `complaint.ts`, `callerLocation.ts`) and the demo data that
sets the kanban status colours. The remaining per-category files in §4.6 and the supporting files
in §4.7 are described in the inventory but not duplicated, because they contain no styling.
Copy the entire file when replacing it.

## `src/index.css`

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/geist";

@container (min-width: 520px) {
  .request-fields-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@container (min-width: 800px) {
  .request-fields-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@container (min-width: 520px) {
  .request-type-card .request-fields-grid {
    position: relative;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .request-type-card .request-fields-grid::before {
    position: absolute;
    inset-block: 1.25rem;
    left: calc(50% - 0.5px);
    width: 1px;
    background-color: color-mix(in srgb, var(--qm-border) 45%, transparent);
    content: '';
    pointer-events: none;
  }
  .request-type-card .request-category-picker { grid-column-start: 2; }
  .request-type-card .request-field-attachments { grid-column: 1; grid-row: 2; }
}

@custom-variant dark (&:is(.dark *));

@theme inline {
    --font-heading: var(--font-sans);
    --font-sans: 'Geist Variable', sans-serif;
    --color-sidebar-ring: var(--sidebar-ring);
    --color-sidebar-border: var(--sidebar-border);
    --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
    --color-sidebar-accent: var(--sidebar-accent);
    --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
    --color-sidebar-primary: var(--sidebar-primary);
    --color-sidebar-foreground: var(--sidebar-foreground);
    --color-sidebar: var(--sidebar);
    --color-chart-5: var(--chart-5);
    --color-chart-4: var(--chart-4);
    --color-chart-3: var(--chart-3);
    --color-chart-2: var(--chart-2);
    --color-chart-1: var(--chart-1);
    --color-ring: var(--ring);
    --color-input: var(--input);
    --color-border: var(--border);
    --color-destructive: var(--destructive);
    --color-accent-foreground: var(--accent-foreground);
    --color-accent: var(--accent);
    --color-muted-foreground: var(--muted-foreground);
    --color-muted: var(--muted);
    --color-secondary-foreground: var(--secondary-foreground);
    --color-secondary: var(--secondary);
    --color-primary-foreground: var(--primary-foreground);
    --color-primary: var(--primary);
    --color-popover-foreground: var(--popover-foreground);
    --color-popover: var(--popover);
    --color-card-foreground: var(--card-foreground);
    --color-card: var(--card);
    --color-foreground: var(--foreground);
    --color-background: var(--background);
    --color-qm-text: var(--qm-text);
    --color-qm-muted: var(--qm-muted);
    --color-qm-page: var(--qm-page);
    --color-qm-card: var(--qm-card);
    --color-qm-border: var(--qm-border);
    --color-qm-input: var(--qm-input);
    --color-qm-placeholder: var(--qm-placeholder);
    --color-qm-blue: var(--qm-blue);
    --color-qm-blue-tint: var(--qm-blue-tint);
    --color-qm-green: var(--qm-green);
    --color-qm-green-tint: var(--qm-green-tint);
    --color-qm-violet: var(--qm-violet);
    --color-qm-violet-tint: var(--qm-violet-tint);
    --color-qm-amber: var(--qm-amber);
    --color-qm-amber-tint: var(--qm-amber-tint);
    --color-qm-slate: var(--qm-slate);
    --color-qm-slate-tint: var(--qm-slate-tint);
    --color-qm-error: var(--qm-error);
    --color-qm-success: var(--qm-success);
    --radius-sm: calc(var(--radius) * 0.6);
    --radius-md: calc(var(--radius) * 0.8);
    --radius-lg: var(--radius);
    --radius-xl: calc(var(--radius) * 1.4);
    --radius-2xl: calc(var(--radius) * 1.8);
    --radius-3xl: calc(var(--radius) * 2.2);
    --radius-4xl: calc(var(--radius) * 2.6);
}

:root {
    --background: oklch(1 0 0);
    --foreground: oklch(0.145 0 0);
    --card: oklch(1 0 0);
    --card-foreground: oklch(0.145 0 0);
    --popover: oklch(1 0 0);
    --popover-foreground: oklch(0.145 0 0);
    --primary: oklch(0.723 0.219 149.579);
    --primary-foreground: oklch(0.205 0.035 151.5);
    --secondary: oklch(0.97 0 0);
    --secondary-foreground: oklch(0.205 0 0);
    --muted: oklch(0.97 0 0);
    --muted-foreground: oklch(0.556 0 0);
    --accent: oklch(0.97 0 0);
    --accent-foreground: oklch(0.205 0 0);
    --destructive: oklch(0.577 0.245 27.325);
    --border: oklch(0.922 0 0);
    --input: oklch(0.922 0 0);
    --ring: var(--qm-blue);
    --chart-1: oklch(0.87 0 0);
    --chart-2: oklch(0.556 0 0);
    --chart-3: oklch(0.439 0 0);
    --chart-4: oklch(0.371 0 0);
    --chart-5: oklch(0.269 0 0);
    --radius: 0.625rem;
    --sidebar: oklch(0.985 0 0);
    --sidebar-foreground: oklch(0.145 0 0);
    --sidebar-primary: oklch(0.205 0 0);
    --sidebar-primary-foreground: oklch(0.985 0 0);
    --sidebar-accent: oklch(0.97 0 0);
    --sidebar-accent-foreground: oklch(0.205 0 0);
    --sidebar-border: oklch(0.922 0 0);
    --sidebar-ring: oklch(0.708 0 0);

    /* Query Management form tokens */
    --qm-text: #17243B;
    --qm-muted: #68758B;
    --qm-page: #F4F7FC;
    --qm-card: #FFFFFF;
    --qm-border: #DCE5F1;
    --qm-input: #D8E0EB;
    --qm-placeholder: #9AA6B6;
    --qm-blue: #2864E8;
    --qm-blue-tint: #EDF4FF;
    --qm-green: #16A36A;
    --qm-green-tint: #EAF8F1;
    --qm-violet: #8055DC;
    --qm-violet-tint: #F3EFFF;
    --qm-amber: #D88A1D;
    --qm-amber-tint: #FFF6E8;
    --qm-slate: #64748B;
    --qm-slate-tint: #F1F4F8;
    --qm-error: #D93036;
    --qm-success: #168557;
}

.dark {
    --background: oklch(0.145 0 0);
    --foreground: oklch(0.985 0 0);
    --card: oklch(0.205 0 0);
    --card-foreground: oklch(0.985 0 0);
    --popover: oklch(0.205 0 0);
    --popover-foreground: oklch(0.985 0 0);
    --primary: oklch(0.792 0.209 151.711);
    --primary-foreground: oklch(0.205 0.035 151.5);
    --secondary: oklch(0.269 0 0);
    --secondary-foreground: oklch(0.985 0 0);
    --muted: oklch(0.269 0 0);
    --muted-foreground: oklch(0.708 0 0);
    --accent: oklch(0.269 0 0);
    --accent-foreground: oklch(0.985 0 0);
    --destructive: oklch(0.704 0.191 22.216);
    --border: oklch(1 0 0 / 10%);
    --input: oklch(1 0 0 / 15%);
    --ring: var(--qm-blue);
    --chart-1: oklch(0.87 0 0);
    --chart-2: oklch(0.556 0 0);
    --chart-3: oklch(0.439 0 0);
    --chart-4: oklch(0.371 0 0);
    --chart-5: oklch(0.269 0 0);
    --sidebar: oklch(0.205 0 0);
    --sidebar-foreground: oklch(0.985 0 0);
    --sidebar-primary: oklch(0.488 0.243 264.376);
    --sidebar-primary-foreground: oklch(0.985 0 0);
    --sidebar-accent: oklch(0.269 0 0);
    --sidebar-accent-foreground: oklch(0.985 0 0);
    --sidebar-border: oklch(1 0 0 / 10%);
    --sidebar-ring: oklch(0.556 0 0);

    --qm-text: #E6ECF7;
    --qm-muted: #93A1B8;
    --qm-page: #0B1220;
    --qm-card: #111A2B;
    --qm-border: #223049;
    --qm-input: #2B3A55;
    --qm-placeholder: #5F6E86;
    --qm-blue: #5B8DF5;
    --qm-blue-tint: #15223D;
    --qm-green: #1FB87B;
    --qm-green-tint: #0F2A22;
    --qm-violet: #A78BFA;
    --qm-violet-tint: #221A3D;
    --qm-amber: #F5B04C;
    --qm-amber-tint: #2B2112;
    --qm-slate: #94A3B8;
    --qm-slate-tint: #1A2231;
    --qm-error: #F0686C;
    --qm-success: #34D399;
}

@layer base {
  * {
    @apply border-border outline-ring/50;
    }
  body {
    @apply bg-background text-foreground;
    }
  html {
    @apply font-sans;
    }
}

```

## `src/app/layout.tsx`

```tsx
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/index.css';

export const metadata: Metadata = {
  title: 'complaint-management-ui',
  icons: { icon: '/v-marc-logo.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

```

## `src/app/[[...slug]]/page.tsx`

```tsx
'use client';

import dynamic from 'next/dynamic';

// The app reads window.location during render, so mount it on the client exactly
// like the Vite entry did.
const App = dynamic(() => import('@/App'), { ssr: false, loading: () => null });

export default function Page() {
  return <App />;
}

```

## `src/hooks/useTheme.ts`

```ts
import { useEffect, useState } from 'react';

export function useTheme() {
  // A fresh app load always starts in light mode, regardless of browser settings
  // or a theme saved for a different origin (for example localhost vs LAN IP).
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
  };

  return { isDark, toggleTheme };
}

```

## `src/hooks/useWorkspaceSidebar.ts`

```ts
import { useEffect, useState } from 'react';

export function useWorkspaceSidebar() {
  const [wide, setWide] = useState(() => window.innerWidth >= 1200);
  const [expanded, setExpanded] = useState(() => window.innerWidth >= 1500);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const updateLayout = () => {
      const isWide = window.innerWidth >= 1200;
      setWide(isWide);
      if (!isWide) setDrawerOpen(false);
    };
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [drawerOpen]);

  return { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth: wide ? (expanded ? 300 : 56) : 300 };
}

```

## `src/config/routes.ts`

```ts
export const routes = {
  home: '/',
  dashboard: '/dashboard',
  masters: '/masters',
  newRequest: '/requests/new',
  requestDetails: (id: string) => `/requests/${encodeURIComponent(id)}`,
  newHelpDeskRequest: '/help-desk/new',
} as const;

```

## `src/App.tsx`

```tsx
export { default } from './routes';

```

## `src/routes/index.tsx`

```tsx
import DashboardPage from '@/screens/DashboardPage';
import EntryPage from '@/screens/EntryPage';
import HelpDeskForm from '@/components/forms/HelpDeskForm';
import RequestPage from '@/screens/RequestPage';
import { useRequests } from '@/hooks/useRequests';
import { useTheme } from '@/hooks/useTheme';
import type { RequestFormData } from '@/lib/requestForm';
import { routes } from '@/config/routes';
import { usePathNavigation } from '@/hooks/usePathNavigation';
import { useCreatedRequestNotice } from '@/hooks/useCreatedRequestNotice';
import MastersPage from '@/screens/MastersPage';
import { MasterOptionsProvider } from '@/hooks/useMasterOptions';

function AppRouteContent() {
  const { route, navigate } = usePathNavigation();
  const { createdCount, createdId, countFlash, showCreatedRequest } = useCreatedRequestNotice();
  const { isDark, toggleTheme } = useTheme();
  const { requests, addRequest, updateRequest } = useRequests();

  const handleRequestCreated = (form: RequestFormData, id: string) => {
    addRequest(form, id);
    showCreatedRequest(id);
    navigate(routes.dashboard);
  };

  const handleHelpDeskCreated = () => {
    navigate(routes.dashboard);
  };

  if (route === routes.newRequest) {
    return <RequestPage requestCount={128 + createdCount} countFlash={countFlash} requests={requests} isDark={isDark} onToggleTheme={toggleTheme} onCreated={handleRequestCreated} onCancel={() => navigate(routes.dashboard)} onOpenHelpDesk={() => navigate(routes.newHelpDeskRequest)} onOpenMasters={() => navigate(routes.masters)} onLogout={() => navigate(routes.home)} />;
  }

  if (route === routes.newHelpDeskRequest) {
    return <HelpDeskForm isDark={isDark} requestCount={128 + createdCount} countFlash={countFlash} onToggleTheme={toggleTheme} onCreated={handleHelpDeskCreated} onCancel={() => navigate(routes.dashboard)} onOpenRequest={() => navigate(routes.newRequest)} onOpenMasters={() => navigate(routes.masters)} onLogout={() => navigate(routes.home)} />;
  }

  if (route === routes.masters) {
    return <MastersPage requestCount={128 + createdCount} countFlash={countFlash} isDark={isDark} onToggleTheme={toggleTheme} onNavigate={(page) => {
      if (page === 'dashboard' || page === 'requests') navigate(routes.dashboard);
      else if (page === 'request') navigate(routes.newRequest);
      else if (page === 'helpDesk') navigate(routes.newHelpDeskRequest);
    }} onLogout={() => navigate(routes.home)} />;
  }

  if (route.startsWith('/requests/') && route !== routes.newRequest) {
    const requestId = decodeURIComponent(route.slice('/requests/'.length));
    const request = requests.find((item) => item.id === requestId);
    if (request) {
      return <RequestPage
        key={request.id}
        requestCount={128 + createdCount}
        countFlash={countFlash}
        requests={requests}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onCreated={handleRequestCreated}
        onUpdated={(form, id) => { updateRequest(id, form); navigate(routes.dashboard); }}
        onCancel={() => navigate(routes.dashboard)}
        onOpenHelpDesk={() => navigate(routes.newHelpDeskRequest)}
        onOpenMasters={() => navigate(routes.masters)}
        onLogout={() => navigate(routes.home)}
        selectedRequest={request}
      />;
    }
  }

  if (route !== routes.dashboard) {
    return <EntryPage isDark={isDark} onToggleTheme={toggleTheme} onEnter={() => navigate(routes.dashboard)} />;
  }

  return <>
    <DashboardPage requests={requests} requestCount={128 + createdCount} countFlash={countFlash} isDark={isDark} onToggleTheme={toggleTheme} onExitWorkspace={() => navigate(routes.home)} onNewRequest={() => navigate(routes.newRequest)} onNewHelpDeskRequest={() => navigate(routes.newHelpDeskRequest)} onOpenMasters={() => navigate(routes.masters)} onSelectRequest={(id) => navigate(routes.requestDetails(id))} />
    {createdId && <div role="status" className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-qm-text px-4 py-3 text-sm text-qm-card shadow-lg ${countFlash ? 'animate-pulse motion-reduce:animate-none' : ''}`}>Request {createdId} created</div>}
  </>;
}

export default function AppRoutes() {
  return <MasterOptionsProvider><AppRouteContent /></MasterOptionsProvider>;
}

```

## `src/screens/EntryPage.tsx`

```tsx
import { ArrowRight, ChevronDown, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import vMarcLogo from '@/assets/v-marc-india-ltd--600.png';

type EntryPageProps = { isDark: boolean; onToggleTheme: () => void; onEnter: () => void };

export default function EntryPage({ isDark, onToggleTheme, onEnter }: EntryPageProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div aria-hidden className="pointer-events-none fixed inset-0 opacity-70" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, color-mix(in oklab, var(--primary) 12%, transparent) 1px, transparent 0)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse 75% 65% at 50% 30%, black 25%, transparent 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-96" style={{ background: 'radial-gradient(ellipse 45% 100% at 50% 0%, color-mix(in oklab, var(--primary) 10%, transparent), transparent)' }} />
      <Button variant="outline" size="icon" onClick={onToggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} className="hidden absolute right-5 top-5 size-11 rounded-[20px] border-[#22C55E]/25 bg-background/80 backdrop-blur">{isDark ? <Sun /> : <Moon />}</Button>
      <main className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
        <img src={vMarcLogo} alt="V-Marc logo" className="mb-7 size-14 rounded-[20px] object-cover" />
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Customer Interaction and Service Management</p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">A better way to<br />manage every query.</h1>
        <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">One place for your team to register, route, and follow up on every request.</p>
        <Card className="mt-9 w-full gap-0 rounded-[20px] border border-[#22C55E]/15 bg-card/90 p-5 backdrop-blur-sm sm:p-6">
          <label htmlFor="department" className="mb-2 block text-left text-sm font-medium">Choose your department</label>
          <div className="relative">
            <select id="department" className="h-11 w-full appearance-none rounded-2xl border border-input bg-background px-3 pr-10 text-sm outline-none focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20">
              <option>HR</option>
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-3 size-4 text-muted-foreground" />
          </div>
          <Button onClick={onEnter} className="mt-3 h-11 w-full gap-2 rounded-2xl">Enter workspace <ArrowRight className="size-4" /></Button>
        </Card>
        <p className="mt-6 text-xs text-muted-foreground">Secure workspace {'\u00B7'} Human Resources</p>
      </main>
    </div>
  );
}

```

## `src/screens/DashboardPage.tsx`

```tsx
import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDownUp, ArrowRight, Check, ChevronDown, Clock3, Filter, Headset, Plus, Search, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import BackButton from '@/components/BackButton';
import { columns } from '@/data/demoRequests';
import type { Request } from '@/types/requests';

type DashboardPageProps = {
  requests: Request[];
  requestCount: number;
  countFlash: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onExitWorkspace: () => void;
  onNewRequest: () => void;
  onNewHelpDeskRequest: () => void;
  onOpenMasters: () => void;
  onSelectRequest: (requestId: string) => void;
};

export default function DashboardPage({ requests, requestCount, countFlash, isDark, onToggleTheme, onExitWorkspace, onNewRequest, onNewHelpDeskRequest, onOpenMasters, onSelectRequest }: DashboardPageProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All requests');

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'request') onNewRequest();
    else if (page === 'helpDesk') onNewHelpDeskRequest();
    else if (page === 'masters') onOpenMasters();
  };

  const filtered = useMemo(() => requests.filter((request) => {
    const matchesQuery = `${request.id} ${request.callerName} ${request.category} ${request.description} ${request.city}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = activeFilter === 'All requests' || request.status === activeFilter;
    return matchesQuery && matchesFilter;
  }), [requests, query, activeFilter]);

  const overdue = requests.filter((request) => request.status !== 'Closed' && request.ageHours >= 48).length;
  const counts = { open: requests.filter((r) => r.status === 'Open').length, pending: requests.filter((r) => r.status === 'Pending at').length, closed: requests.filter((r) => r.status === 'Closed').length };

  return (
    <div className="min-h-screen bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={onExitWorkspace} label="Back to workspace entry" />}
      />

      <WorkspaceSidebar wide={wide} expanded={expanded} drawerOpen={drawerOpen} setExpanded={setExpanded} setDrawerOpen={setDrawerOpen} menuWidth={menuWidth} requestCount={requestCount} countFlash={countFlash} activePage="dashboard" onNavigate={handleSidebarNavigate} onLogout={onExitWorkspace} />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
        <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="mb-2 text-xs font-medium text-qm-muted">Workspace <span className="mx-1">/</span> Requests</p><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Good morning, HR team <span aria-hidden></span></h1><p className="mt-1.5 text-sm text-qm-muted">Here is what's happening with your requests today.</p></div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={onNewRequest} className="h-11 gap-2 rounded-2xl bg-qm-blue px-4 text-white hover:bg-qm-blue/90"><Plus className="size-4" /> Log a new request</Button>
            <Button onClick={onNewHelpDeskRequest} variant="outline" className="h-11 gap-2 rounded-2xl border-qm-border bg-qm-card px-4 text-qm-text hover:bg-qm-blue-tint"><Headset className="size-4" /> Help Desk request</Button>
          </div>
        </div>

        <section aria-label="Request overview" className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Total requests" value={requests.length} note="Across all statuses" icon={<Users />} accent="green" />
          <Metric label="Open requests" value={counts.open} note="Waiting for action" icon={<Clock3 />} accent="amber" />
          <Metric label="Pending at" value={counts.pending} note="With another team" icon={<ArrowDownUp />} accent="blue" />
          <Metric label="Closed requests" value={counts.closed} note="Resolved successfully" icon={<Check />} accent="purple" />
        </section>

        <Card className="mb-7 flex flex-col gap-4 rounded-[20px] border-qm-amber/20 bg-qm-amber-tint p-4 ring-qm-border sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-qm-amber/10 text-qm-amber"><Clock3 className="size-5" /></div><div><p className="text-sm font-semibold">48-hour follow-up</p><p className="text-xs text-qm-muted">Requests that may need an update from the assigned team.</p></div></div>
          <div className="flex flex-wrap items-center gap-3 sm:justify-end"><p className="text-sm text-qm-muted"><span className="text-xl font-semibold text-qm-text">{overdue}</span> requests crossed 48 hours</p><Button variant="outline" className="h-11 rounded-2xl border-qm-amber/30 bg-qm-card text-qm-text hover:bg-qm-amber-tint" onClick={() => setActiveFilter(activeFilter === 'Pending at' ? 'All requests' : 'Pending at')}>Review pending <ArrowRight className="size-3.5" /></Button></div>
        </Card>

        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div><h2 className="text-base font-semibold">Request board</h2><p className="mt-0.5 text-xs text-qm-muted">Track requests through each stage.</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-48 flex-1 sm:flex-none"><Search className="absolute left-3 top-3 size-4 text-qm-blue" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search requests" className="h-11 rounded-2xl border-qm-input bg-qm-card pl-9 text-qm-text placeholder:text-qm-placeholder sm:w-56" /></div>
            <label className="relative"><span className="sr-only">Filter requests</span><Filter className="absolute left-3 top-3.5 size-3.5 text-qm-blue" /><select aria-label="Filter requests" value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)} className="h-11 appearance-none rounded-2xl border border-qm-input bg-qm-card py-1 pl-8 pr-8 text-xs font-medium text-qm-text outline-none focus-visible:border-qm-blue/60 focus-visible:ring-2 focus-visible:ring-qm-blue/20"><option>All requests</option><option>Open</option><option>Pending at</option><option>Closed</option></select><ChevronDown className="pointer-events-none absolute right-2.5 top-4 size-3 text-qm-muted" /></label>
            <Button variant="outline" size="icon" aria-label="Sort requests" className="size-11 rounded-2xl border-qm-input bg-qm-card text-qm-text hover:bg-qm-blue-tint"><ArrowDownUp className="size-4" /></Button>
          </div>
        </div>

        <section aria-label="Requests by status" className="grid items-start gap-4 lg:grid-cols-3">
          {columns.map((column) => {
            const items = filtered.filter((request) => request.status === column.status);
            const totalInColumn = requests.filter((request) => request.status === column.status).length;
            return <div key={column.status} className="min-w-0 rounded-[20px] border border-qm-border bg-qm-blue-tint/40 p-3 sm:p-4">
              <div className="mb-3 flex items-center justify-between px-1"><div className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${column.color}`} /><h3 className="text-sm font-semibold">{column.status}</h3><span className="rounded-full bg-qm-card px-2 py-1 text-[11px] font-semibold text-qm-muted">{totalInColumn}</span></div><button className="flex size-11 items-center justify-center rounded-2xl text-qm-muted transition-colors hover:bg-qm-blue-tint hover:text-qm-blue" aria-label={`Options for ${column.status}`}><ChevronDown className="size-4" /></button></div>
              <p className="mb-3 px-1 text-xs text-qm-muted">{column.hint}</p>
              <div className="space-y-3">
                {items.map((request) => <RequestCard key={request.id} request={request} onClick={() => onSelectRequest(request.id)} />)}
                {items.length === 0 && <div className="rounded-[20px] border border-dashed border-qm-blue/20 bg-qm-card/60 px-4 py-8 text-center text-xs text-qm-muted">No requests here</div>}
              </div>
              {column.status === 'Open' && <button onClick={onNewRequest} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-qm-blue/30 py-2 text-xs font-medium text-qm-blue transition-colors hover:border-qm-blue hover:bg-qm-blue-tint"><Plus className="size-3.5" /> Add request</button>}
            </div>;
          })}
        </section>
        <p className="mt-5 text-center text-xs text-qm-muted">Showing {filtered.length} of {requests.length} requests <span className="mx-1">{'\u00B7'}</span> Demo data for frontend preview</p>
        </div>
      </main>
    </div>
  );
}

function Metric({ label, value, note, icon, accent }: { label: string; value: number; note: string; icon: ReactNode; accent: 'green' | 'amber' | 'blue' | 'purple' }) {
  const accents = {
    green: 'border-qm-green/20 bg-qm-green-tint text-qm-green',
    amber: 'border-qm-amber/20 bg-qm-amber-tint text-qm-amber',
    blue: 'border-qm-blue/20 bg-qm-blue-tint text-qm-blue',
    purple: 'border-qm-violet/20 bg-qm-violet-tint text-qm-violet',
  }[accent];
  return <Card className={`gap-3 rounded-[20px] border bg-qm-card p-4 ring-qm-border transition-colors hover:border-qm-blue/30 sm:p-5 ${accents}`}><div className="flex items-center justify-between"><p className="text-xs font-semibold text-qm-muted">{label}</p><span className="flex size-11 items-center justify-center rounded-2xl bg-current/10 [&_svg]:size-4">{icon}</span></div><div className="flex items-end justify-between"><p className="text-3xl font-semibold tracking-tight text-qm-text">{value}</p><p className="pb-1 text-[11px] text-qm-muted">{note}</p></div></Card>;
}

function RequestCard({ request, onClick }: { request: Request; onClick: () => void }) {
  const overdue = request.status !== 'Closed' && request.ageHours >= 48;
  return <Card role="button" tabIndex={0} onClick={onClick} onKeyDown={(event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(); }
  }} aria-label={`Open request ${request.id}`} className="cursor-pointer gap-3 rounded-[20px] border border-qm-border bg-qm-card p-3.5 text-qm-text ring-qm-border transition-colors hover:border-qm-blue/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qm-blue sm:p-4">
    <div className="flex items-start justify-between gap-2"><span className="font-mono text-[11px] font-medium text-qm-muted">{request.id}</span><span aria-hidden className="flex size-11 items-center justify-center rounded-2xl text-qm-muted"><ChevronDown className="size-4" /></span></div>
    <div><p className="text-sm font-semibold">{request.callerName}</p><p className="mt-0.5 text-[11px] text-qm-muted">{request.callerType} <span className="mx-1">{'\u00B7'}</span> {request.city || request.contactNumber}</p></div>
    <p className="line-clamp-2 text-xs leading-5 text-qm-muted">{request.description}</p>
    <div className="flex flex-wrap items-center gap-1.5"><span className="rounded-full bg-qm-violet-tint px-2.5 py-1 text-[10px] font-semibold text-qm-violet">{request.category}</span>{request.status === 'Open' && request.reopened && <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">Reopened</span>}{overdue && <span className="inline-flex items-center gap-1 rounded-full bg-qm-amber-tint px-2.5 py-1 text-[10px] font-semibold text-qm-amber"><Clock3 className="size-3" /> 48h+ follow-up</span>}</div>
    {request.status === 'Pending at' && <p className="text-[11px] font-medium text-qm-blue">Pending at: {request.pendingAssignee || request.formData?.pendingAssignee || 'Not Found'}</p>}
    <div className="flex items-center justify-between border-t border-qm-border pt-2.5"><span className="truncate pr-2 text-[10px] text-qm-muted">To: {request.redirectTo}</span><span className="shrink-0 text-[10px] text-qm-muted">{request.createdLabel}</span></div>
  </Card>;
}

```

## `src/screens/RequestPage.tsx`

```tsx
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import BackButton from '@/components/BackButton';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import RequestForm from '@/components/forms/RequestForm';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import { initialForm, type RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';

type RequestPageProps = {
  requestCount: number; countFlash: boolean; isDark: boolean;
  requests: Request[];
  onToggleTheme: () => void; onCreated: (form: RequestFormData, id: string) => void; onUpdated?: (form: RequestFormData, id: string) => void; onCancel: () => void; onOpenHelpDesk: () => void; onOpenMasters: () => void; onLogout: () => void;
  selectedRequest?: Request;
};

function makeInitialValues(request: Request): RequestFormData {
  if (request.formData) return { ...request.formData, requestId: request.id };
  return {
    ...initialForm,
    requestId: request.id,
    callerName: request.callerName,
    callerType: request.callerType,
    contactNumber: request.contactNumber,
    city: request.city,
    category: request.category === 'Coupons' ? 'Coupon' : request.category,
    redirectTo: request.redirectTo,
    description: request.description,
    ticketStatus: request.status === 'Pending at' ? 'Pending At' : request.status,
  };
}

export default function RequestPage({ requestCount, countFlash, isDark, requests, onToggleTheme, onCreated, onUpdated, onCancel, onOpenHelpDesk, onOpenMasters, onLogout, selectedRequest }: RequestPageProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const [message, setMessage] = useState('');
  const [messageTimer, setMessageTimer] = useState<ReturnType<typeof setTimeout>>();
  const showMessage = (text: string) => {
    setMessage(text);
    if (messageTimer) clearTimeout(messageTimer);
    setMessageTimer(setTimeout(() => setMessage(''), 2600));
  };
  useEffect(() => () => { if (messageTimer) clearTimeout(messageTimer); }, [messageTimer]);

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'dashboard' || page === 'requests') onCancel();
    else if (page === 'helpDesk') onOpenHelpDesk();
    else if (page === 'masters') onOpenMasters();
    else showMessage(selectedRequest ? 'You are already viewing this request.' : 'You are already on the new request form.');
  };
  const handleSubmit = (form: RequestFormData, id: string) => {
    if (selectedRequest) onUpdated?.(form, id);
    else onCreated(form, id);
  };
  const editing = !!selectedRequest;

  return (
    <div className="min-h-screen bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={onCancel} label="Back to requests" />}
        centerContent={<form className="mx-auto w-full min-w-0 max-w-[420px] min-[720px]:absolute min-[720px]:left-1/2 min-[720px]:w-[min(420px,38vw)] min-[720px]:-translate-x-1/2" onSubmit={(event) => { event.preventDefault(); showMessage('Search is a placeholder in this preview.'); }}>
          <div className="relative"><Search aria-hidden className="absolute left-4 top-3 size-4 text-qm-placeholder" /><Input aria-label="Search" placeholder="Search" className="h-10 rounded-full border-qm-input bg-qm-page pl-[42px] focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 focus-visible:bg-qm-card" /></div>
        </form>}
      />

      <WorkspaceSidebar wide={wide} expanded={expanded} drawerOpen={drawerOpen} setExpanded={setExpanded} setDrawerOpen={setDrawerOpen} menuWidth={menuWidth} requestCount={requestCount} countFlash={countFlash} activePage="request" onNavigate={handleSidebarNavigate} onLogout={onLogout} />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
        <RequestForm
          formType="complaint"
          requests={requests}
          onCreated={handleSubmit}
          onCancel={onCancel}
          initialValues={selectedRequest ? makeInitialValues(selectedRequest) : undefined}
          editMode={editing}
          heading={<>
            <nav aria-label="Breadcrumb" className="mb-1 text-[11px] text-qm-muted">HR workspace <span className="mx-1">/</span> Requests <span className="mx-1">/</span> <span className="font-semibold text-qm-text" aria-current="page">{selectedRequest?.id ?? 'New request'}</span></nav>
            <h1 className="text-[22px] font-bold leading-tight tracking-tight">{editing ? `Update ${selectedRequest.id}` : 'Create request'}</h1>
          </>}
        />
      </main>
      {message && <div role="status" className="fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 rounded-[10px] bg-qm-text px-4 py-3 text-sm text-qm-card shadow-lg">{message}</div>}
    </div>
  );
}

```

## `src/screens/MastersPage.tsx`

```tsx
import { useState, type FormEvent } from 'react';
import { ChevronRight, ClipboardList, Info, Link2, ListFilter, MessageSquareText, Package, Plus, Search, Trash2, X } from 'lucide-react';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import BackButton from '@/components/BackButton';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import { useMasterOptions } from '@/hooks/useMasterOptions';

type MastersPageProps = {
  requestCount: number;
  countFlash: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (page: WorkspacePage) => void;
  onLogout: () => void;
};

const masterCatalog = [
  {
    key: 'product',
    name: 'Product Master',
    description: 'Products, groups, models, and items used in requests.',
    icon: Package,
    accent: 'bg-qm-blue-tint text-qm-blue',
    groups: [
      { context: 'FMEG', detail: 'Repair / Replacement', fields: [{ name: 'Product Group', optionKey: 'product.productGroup' }, { name: 'Model', optionKey: 'product.model', dependsOn: 'Product Group', parentKey: 'product.productGroup' }] },
      { context: 'Marcomm', detail: 'All request types', fields: [{ name: 'Item', optionKey: 'product.marcomm.item' }] },
    ],
  },
  {
    key: 'complaint',
    name: 'Complaint Master',
    description: 'Complaint categories, issue types, partner responses, and related options.',
    icon: ClipboardList,
    accent: 'bg-qm-amber-tint text-qm-amber',
    groups: [
      { context: 'FMEG', detail: 'Repair / Replacement', fields: [{ name: 'Complaint Category', optionKey: 'complaint.fmeg.complaintCategory' }, { name: 'Partner Response', optionKey: 'complaint.partnerResponse' }] },
      { context: 'Marcomm', detail: 'Complaint', fields: [{ name: 'Issue Type', optionKey: 'complaint.marcomm.issueType', dependsOn: 'Item', parentKey: 'product.marcomm.item' }] },
      { context: 'Coupon', detail: 'All request types', fields: [{ name: 'Issue Type', optionKey: 'complaint.coupon.issueType' }, { name: 'Relevant Solutions', optionKey: 'complaint.coupon.relevantSolution', dependsOn: 'Issue Type', parentKey: 'complaint.coupon.issueType' }, { name: 'KYC status shown in app', optionKey: 'complaint.coupon.kycStatus' }] },
    ],
  },
  {
    key: 'enquiry',
    name: 'Enquiry Master',
    description: 'Query types, enquiry types, lead sources, and requirements.',
    icon: MessageSquareText,
    accent: 'bg-qm-violet-tint text-qm-violet',
    groups: [
      { context: 'FMEG', detail: 'Other Query', fields: [{ name: 'Query Type', optionKey: 'enquiry.fmeg.queryType' }] },
      { context: 'MVCC', detail: 'Request details', fields: [{ name: 'Query Type', optionKey: 'enquiry.mvcc.queryType' }] },
      { context: 'GEM', detail: 'Request details', fields: [{ name: 'Query Type', optionKey: 'enquiry.gem.queryType' }] },
      { context: 'Enquiry', detail: 'All enquiry requests', fields: [{ name: 'Enquiry Type', optionKey: 'enquiry.enquiry.enquiryType' }, { name: 'Lead source', optionKey: 'enquiry.enquiry.leadSource' }] },
      { context: 'Marcomm', detail: 'Enquiry', fields: [{ name: 'Requirement', optionKey: 'enquiry.marcomm.requirement', dependsOn: 'Item', parentKey: 'product.marcomm.item' }] },
    ],
  },
] as const;

export default function MastersPage({ requestCount, countFlash, isDark, onToggleTheme, onNavigate, onLogout }: MastersPageProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const { getOptions, setOptions } = useMasterOptions();
  const [selectedKey, setSelectedKey] = useState<(typeof masterCatalog)[number]['key']>('product');
  const selectedMaster = masterCatalog.find((master) => master.key === selectedKey) ?? masterCatalog[0];
  const [activeField, setActiveField] = useState<{ name: string; key: string; context: string; parentKey?: string } | null>(null);
  const [activeParent, setActiveParent] = useState('');
  const [search, setSearch] = useState('');
  const [newOption, setNewOption] = useState('');
  const [feedback, setFeedback] = useState('');
  const SelectedMasterIcon = selectedMaster.icon;
  const parentOptions = activeField?.parentKey ? getOptions(activeField.parentKey) : [];
  const optionList = activeField
    ? getOptions(activeField.key, activeField.parentKey ? activeParent : undefined)
    : [];
  const visibleOptions = optionList.filter((option) => option.toLowerCase().includes(search.trim().toLowerCase()));

  const openField = (field: { name: string; optionKey: string; parentKey?: string }, context: string) => {
    setActiveField({ name: field.name, key: field.optionKey, context, parentKey: field.parentKey });
    setActiveParent(field.parentKey ? getOptions(field.parentKey)[0] ?? '' : '');
    setSearch('');
    setNewOption('');
    setFeedback('');
  };

  const addOption = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeField) return;
    const value = newOption.trim();
    if (!value) return;
    if (optionList.some((option) => option.toLocaleLowerCase() === value.toLocaleLowerCase())) {
      setFeedback('That option already exists.');
      return;
    }
    setOptions(activeField.key, [...optionList, value], activeField.parentKey ? activeParent : undefined);
    setNewOption('');
    setFeedback(`Added “${value}”.`);
  };

  const removeOption = (value: string) => {
    if (!activeField) return;
    setOptions(activeField.key, optionList.filter((option) => option !== value), activeField.parentKey ? activeParent : undefined);
    setFeedback(`Removed “${value}”.`);
  };

  return (
    <div className="min-h-screen bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />}
      />

      <WorkspaceSidebar
        wide={wide}
        expanded={expanded}
        drawerOpen={drawerOpen}
        setExpanded={setExpanded}
        setDrawerOpen={setDrawerOpen}
        menuWidth={menuWidth}
        requestCount={requestCount}
        countFlash={countFlash}
        activePage="masters"
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
        <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-qm-border pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-qm-muted">Workspace <span className="mx-1 text-qm-border">/</span> Administration</p>
              <h1 className="text-[26px] font-semibold tracking-tight sm:text-[30px]">Masters</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-qm-muted">Manage the dropdown options used across request categories.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-qm-border bg-qm-card px-3 py-2 text-xs font-medium text-qm-muted"><ListFilter aria-hidden className="size-3.5 text-qm-blue" /> 3 master lists</span>
          </div>

          <section aria-label="Master areas" className="mb-7 grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
            {masterCatalog.map(({ key, name, description, icon: Icon, accent }) => {
              const active = key === selectedKey;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setSelectedKey(key); setActiveField(null); }}
                  className={`flex min-h-[132px] flex-col rounded-2xl border p-4 text-left text-qm-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qm-blue sm:p-5 ${active ? 'border-qm-blue/40 bg-qm-blue-tint/35 shadow-sm' : 'border-qm-border bg-qm-card hover:border-qm-blue/30 hover:bg-qm-blue-tint/15'}`}
                >
                  <span className="mb-3 flex items-center justify-between gap-3">
                    <span className={`flex size-9 items-center justify-center rounded-xl ${accent}`}><Icon aria-hidden className="size-[18px]" /></span>
                    <ChevronRight aria-hidden className={`size-4 transition-transform ${active ? 'translate-x-0.5 text-qm-blue' : 'text-qm-muted'}`} />
                  </span>
                  <span className="text-[13px] font-semibold">{name}</span>
                  <span className="mt-1 text-xs leading-[1.45] text-qm-muted">{description}</span>
                </button>
              );
            })}
          </section>

          <div className={`grid items-start gap-5 ${activeField ? 'xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.92fr)]' : ''}`}>
          <section aria-labelledby="selected-master-title" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-qm-border pb-3">
              <div>
                <div className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-qm-muted"><span className={`flex size-6 items-center justify-center rounded-lg ${selectedMaster.accent}`}><SelectedMasterIcon aria-hidden className="size-3.5" /></span>Master fields</div>
                <h2 id="selected-master-title" className="text-base font-semibold tracking-tight">{selectedMaster.name}</h2>
                <p className="mt-1 text-xs text-qm-muted">Fields are grouped by the request context where they appear.</p>
              </div>
              <span className="rounded-lg bg-qm-page px-2.5 py-1.5 text-[11px] font-medium text-qm-muted">{selectedMaster.groups.length} contexts</span>
            </div>

            <div className={`grid items-start gap-3 ${activeField ? 'xl:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
              {selectedMaster.groups.map((group) => (
                <Card key={`${group.context}-${group.detail}`} className="gap-0 rounded-2xl border border-qm-border bg-qm-card p-0 text-qm-text ring-qm-border">
                  <div className="border-b border-qm-border px-4 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[13px] font-semibold">{group.context}</h3>
                      <span className="rounded-md bg-qm-page px-2 py-1 text-[10px] font-medium text-qm-muted">{group.detail}</span>
                    </div>
                  </div>
                  <ul className="divide-y divide-qm-border px-4">
                    {group.fields.map((field) => {
                      const parent = 'parentKey' in field ? field.parentKey : undefined;
                      const count = getOptions(field.optionKey, parent ? getOptions(parent)[0] : undefined).length;
                      const selected = activeField?.key === field.optionKey && activeField.context === `${group.context} · ${group.detail}`;
                      return (
                        <li key={field.name}>
                          <button
                            type="button"
                            aria-pressed={selected}
                            onClick={() => openField(field, `${group.context} · ${group.detail}`)}
                            className={`group/field flex min-h-[58px] w-full items-center justify-between gap-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-qm-blue ${selected ? 'text-qm-blue' : 'text-qm-text'}`}
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-[13px] font-medium">{field.name}</span>
                              {'dependsOn' in field && field.dependsOn && (
                                <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-qm-muted">
                                  <Link2 aria-hidden className="size-3 text-qm-blue" /> Depends on {field.dependsOn}
                                </span>
                              )}
                            </span>
                            <span className="flex shrink-0 items-center gap-2 text-[10px] font-medium text-qm-muted"><span>{count} options</span><span className="text-qm-blue opacity-0 transition-opacity group-hover/field:opacity-100 group-focus-visible/field:opacity-100">Manage</span><ChevronRight aria-hidden className="size-3.5 text-qm-blue" /></span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              ))}
            </div>
          </section>

          {activeField && (
            <aside aria-label={`${activeField.name} option manager`} className="min-w-0 xl:sticky xl:top-20">
            <Card className="gap-0 rounded-2xl border border-qm-border bg-qm-card p-0 text-qm-text ring-qm-border">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-qm-border px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-qm-blue">{activeField.context}</p>
                  <h3 className="mt-1 text-base font-semibold">{activeField.name}</h3>
                  <p className="mt-1 text-xs text-qm-muted">Add, find, or remove options for this request field.</p>
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label="Close option manager" onClick={() => { setActiveField(null); setFeedback(''); }} className="size-10 rounded-xl text-qm-muted hover:bg-qm-blue-tint hover:text-qm-text"><X className="size-4" /></Button>
              </div>

              <div className="grid gap-5 p-4 sm:p-5">
                <div className="space-y-4">
                  {activeField.parentKey && (
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold">{activeField.parentKey === 'product.productGroup' ? 'Product Group' : activeField.parentKey === 'product.marcomm.item' ? 'Item' : 'Issue Type'}</span>
                      <select value={activeParent} onChange={(event) => { setActiveParent(event.target.value); setFeedback(''); }} className="h-11 w-full rounded-xl border border-qm-input bg-qm-page px-3 text-sm text-qm-text outline-none focus-visible:border-qm-blue/60 focus-visible:ring-2 focus-visible:ring-qm-blue/20">
                        <option value="" disabled>Select a parent option</option>
                        {parentOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </label>
                  )}

                  <form onSubmit={addOption} className="space-y-2">
                    <label htmlFor="new-master-option" className="block text-xs font-semibold">Add an option</label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input id="new-master-option" value={newOption} onChange={(event) => setNewOption(event.target.value)} placeholder="Enter option name" className="h-11 rounded-xl border-qm-input bg-qm-page text-qm-text placeholder:text-qm-placeholder" />
                      <Button type="submit" disabled={!newOption.trim() || (!!activeField.parentKey && !activeParent)} className="h-11 gap-2 rounded-xl bg-qm-blue px-4 text-white hover:bg-qm-blue/90"><Plus className="size-4" /> Add</Button>
                    </div>
                  </form>
                  <div className="flex items-start gap-2 rounded-xl bg-qm-blue-tint/60 px-3 py-2.5 text-[11px] leading-5 text-qm-muted">
                    <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-qm-blue" />
                    <p>Updates here are reflected in the matching dropdown in New Request.</p>
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div><h4 className="text-sm font-semibold">Current options</h4><p className="mt-0.5 text-[11px] text-qm-muted">{optionList.length} {optionList.length === 1 ? 'option' : 'options'}</p></div>
                    <div className="relative w-full sm:max-w-[260px]">
                      <Search aria-hidden className="absolute left-3 top-3 size-4 text-qm-muted" />
                      <Input aria-label={`Search ${activeField.name} options`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search options" className="h-10 rounded-xl border-qm-input bg-qm-page pl-9 text-sm text-qm-text placeholder:text-qm-placeholder" />
                    </div>
                  </div>
                  <ul className="max-h-[360px] divide-y divide-qm-border overflow-y-auto rounded-xl border border-qm-border">
                    {visibleOptions.map((option) => (
                      <li key={option} className="flex min-h-12 items-center justify-between gap-3 px-3 py-2.5">
                        <span className="min-w-0 break-words text-xs font-medium">{option}</span>
                        <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${option}`} onClick={() => removeOption(option)} className="size-9 shrink-0 rounded-lg text-qm-muted hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"><Trash2 className="size-4" /></Button>
                      </li>
                    ))}
                    {visibleOptions.length === 0 && <li className="px-4 py-8 text-center text-xs text-qm-muted">{optionList.length ? 'No matching options.' : 'No options for this selection yet. Add one to get started.'}</li>}
                  </ul>
                </div>
              </div>
              {feedback && <p role="status" className="border-t border-qm-border px-4 py-3 text-xs font-medium text-qm-blue sm:px-5">{feedback}</p>}
            </Card>
            </aside>
          )}
          </div>
        </div>
      </main>
    </div>
  );
}

```

## `src/components/WorkspaceHeader.tsx`

```tsx
import type { ReactNode } from 'react';
import { Bell, Moon, Search, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import vMarcLogo from '@/assets/v-marc-india-ltd--600.png';

type WorkspaceHeaderProps = {
  isDark: boolean;
  onToggleTheme: () => void;
  backButton: ReactNode;
  centerContent?: ReactNode;
};

export default function WorkspaceHeader({ isDark, onToggleTheme, backButton, centerContent }: WorkspaceHeaderProps) {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-qm-border bg-qm-card">
        <div className="relative flex h-full items-center gap-3 px-4 min-[720px]:px-6">
          {backButton}
          <div className="flex min-w-0 shrink-0 items-center gap-3">
            <img src={vMarcLogo} alt="V-Marc logo" className="size-10 shrink-0 rounded-[10px] object-cover" />
            <div className="hidden min-w-0 leading-tight min-[900px]:block"><p className="truncate text-sm font-bold">CISM</p><p className="text-[11px] text-qm-muted">Customer Interaction and Service Management</p></div>
          </div>
          {centerContent ?? <form className="mx-auto w-full min-w-0 max-w-[420px] min-[720px]:absolute min-[720px]:left-1/2 min-[720px]:w-[min(420px,38vw)] min-[720px]:-translate-x-1/2" onSubmit={(event) => event.preventDefault()}>
            <div className="relative"><Search aria-hidden className="absolute left-4 top-3 size-4 text-qm-placeholder" /><Input aria-label="Search" placeholder="Search" className="h-10 rounded-full border-qm-input bg-qm-page pl-[42px] focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 focus-visible:bg-qm-card" /></div>
          </form>}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Notifications" className="size-9 rounded-lg text-qm-muted hover:bg-qm-blue-tint hover:text-qm-blue"><Bell className="size-4" /></Button>
            <span className="inline-flex h-8 items-center gap-2 rounded-full border border-qm-border bg-qm-page px-3 text-xs font-semibold max-[599px]:px-2"><span className="size-1.5 rounded-full bg-qm-green" /><span className="max-[599px]:sr-only">HR Team</span></span>
            <Button variant="outline" size="icon" onClick={onToggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} className="hidden size-9 rounded-lg border-qm-border bg-qm-card text-qm-text hover:bg-qm-blue-tint">{isDark ? <Sun /> : <Moon />}</Button>
          </div>
        </div>
      </header>
      <div aria-hidden className="h-16" />
    </>
  );
}

```

## `src/components/WorkspaceSidebar.tsx`

```tsx
import { useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { ChevronLeft, ChevronRight, Grid2X2, List, LogOut, Menu, Plus, Settings2, Ticket, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type WorkspacePage = 'dashboard' | 'requests' | 'request' | 'helpDesk' | 'masters';

type WorkspaceSidebarProps = {
  wide: boolean;
  expanded: boolean;
  drawerOpen: boolean;
  setExpanded: Dispatch<SetStateAction<boolean>>;
  setDrawerOpen: Dispatch<SetStateAction<boolean>>;
  menuWidth: number;
  requestCount: number;
  countFlash: boolean;
  activePage: WorkspacePage;
  onNavigate: (page: WorkspacePage) => void;
  onLogout: () => void;
};

const navItems = [
  { page: 'dashboard', label: 'Dashboard', icon: Grid2X2 },
  { page: 'masters', label: 'Masters', icon: Settings2 },
  { page: 'requests', label: 'Requests', icon: List },
  { page: 'request', label: 'New request', icon: Plus },
  { page: 'helpDesk', label: 'Help Desk', icon: Ticket },
] as const;

export default function WorkspaceSidebar({ wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth, requestCount, countFlash, activePage, onNavigate, onLogout }: WorkspaceSidebarProps) {
  const tabRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = () => { setDrawerOpen(false); tabRef.current?.focus(); };

  return <>
    {!wide && drawerOpen && <button aria-label="Close navigation" onClick={closeDrawer} className="fixed inset-0 z-40 bg-black/30" />}
    <aside aria-label="Main navigation" aria-hidden={!wide && !drawerOpen} inert={!wide && !drawerOpen} className={`fixed bottom-0 top-16 z-40 flex flex-col border-r border-qm-border bg-qm-card transition-[width,transform] duration-300 motion-reduce:transition-none ${wide ? 'left-0' : 'left-0 shadow-xl'} ${wide || drawerOpen ? 'translate-x-0' : '-translate-x-full'}`} style={{ width: menuWidth, maxWidth: wide ? undefined : 'calc(100vw - 48px)' }}>
      <div className={`flex h-16 items-center border-b border-qm-border ${expanded || !wide ? 'justify-between px-4' : 'justify-center px-2'}`}>
        {(expanded || !wide) && <span className="text-sm font-bold">Menu</span>}
        <Button variant="outline" size="icon" aria-label={wide ? (expanded ? 'Collapse sidebar' : 'Expand sidebar') : 'Close sidebar'} aria-expanded={wide ? expanded : drawerOpen} onClick={() => wide ? setExpanded((value) => !value) : closeDrawer()} className="size-9 rounded-lg border-qm-border bg-qm-card text-qm-text hover:bg-qm-blue-tint">
          {wide ? (expanded ? <ChevronLeft /> : <ChevronRight />) : <X />}
        </Button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {navItems.map(({ page, label, icon: Icon }) => {
          const active = page === activePage;
          return <button key={page} type="button" aria-current={active ? 'page' : undefined} aria-label={label} title={wide && !expanded ? label : undefined}
            onClick={() => { if (!active) onNavigate(page); if (!wide) closeDrawer(); }}
            className={`group relative flex h-10 w-full items-center rounded-[9px] text-[13px] font-semibold transition-colors ${expanded || !wide ? 'gap-3 px-3' : 'justify-center px-0'} ${active ? 'bg-qm-blue-tint text-qm-blue' : 'text-qm-muted hover:bg-qm-blue-tint hover:text-qm-text'}`}>
            {active && <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-qm-blue" />}
            <span className="relative flex size-[18px] shrink-0 items-center justify-center"><Icon aria-hidden className="size-[18px]" />{page === 'requests' && !expanded && wide && <span className={`absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full border border-qm-card px-1 text-[9px] font-bold ${countFlash ? 'animate-pulse bg-qm-blue text-white motion-reduce:animate-none' : 'bg-qm-page text-qm-muted'}`}>{requestCount}</span>}</span>
            {(expanded || !wide) && <span className="flex-1 text-left">{label}</span>}
            {page === 'requests' && (expanded || !wide) && <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${countFlash ? 'animate-pulse border-qm-blue bg-qm-blue text-white motion-reduce:animate-none' : 'border-qm-border bg-qm-page text-qm-muted'}`}>{requestCount}</span>}
          </button>;
        })}
      </nav>
      <div className="mt-auto border-t border-qm-border p-2">
        <button type="button" aria-label="Logout" title={wide && !expanded ? 'Logout' : undefined} onClick={onLogout}
          className={`flex h-10 w-full items-center rounded-[9px] text-[13px] font-semibold text-qm-muted transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 ${expanded || !wide ? 'gap-3 px-3' : 'justify-center px-0'}`}>
          <LogOut aria-hidden className="size-[18px] shrink-0" />
          {(expanded || !wide) && <span className="text-left">Logout</span>}
        </button>
      </div>
    </aside>
    {!wide && <button ref={tabRef} type="button" onClick={() => setDrawerOpen((value) => !value)} aria-expanded={drawerOpen} aria-label={drawerOpen ? 'Close menu' : 'Open menu'} className={`fixed top-1/2 z-50 flex -translate-y-1/2 items-center gap-1 rounded-r-lg bg-qm-blue px-2 py-3 text-xs font-semibold text-white shadow-lg transition-[left] duration-300 motion-reduce:transition-none ${drawerOpen ? 'left-[min(300px,calc(100vw-48px))]' : 'left-0'} [writing-mode:vertical-rl]`}><Menu className="size-4" />Menu</button>}
  </>;
}

```

## `src/components/BackButton.tsx`

```tsx
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

type BackButtonProps = {
  onClick: () => void;
  label?: string;
};

export default function BackButton({ onClick, label = 'Back' }: BackButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="border-qm-border bg-qm-card text-qm-text hover:bg-qm-blue-tint"
    >
      <ArrowLeft aria-hidden className="size-4" />
    </Button>
  );
}

```

## `src/components/FormCard.tsx`

```tsx
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '@/config/requestFormStyles';

export type FormCardAccent = 'blue' | 'green' | 'violet' | 'amber' | 'slate' | 'pink';

const accents: Record<FormCardAccent, { strip: string; header: string; icon: string; number: string }> = {
  blue: { strip: 'bg-qm-blue', header: 'from-qm-blue-tint', icon: 'text-qm-blue ring-qm-blue/25', number: 'border-qm-blue/30 text-qm-blue' },
  green: { strip: 'bg-qm-green', header: 'from-qm-green-tint', icon: 'text-qm-green ring-qm-green/25', number: 'border-qm-green/30 text-qm-green' },
  violet: { strip: 'bg-qm-violet', header: 'from-qm-violet-tint', icon: 'text-qm-violet ring-qm-violet/25', number: 'border-qm-violet/30 text-qm-violet' },
  amber: { strip: 'bg-qm-amber', header: 'from-qm-amber-tint', icon: 'text-qm-amber ring-qm-amber/25', number: 'border-qm-amber/30 text-qm-amber' },
  slate: { strip: 'bg-qm-slate', header: 'from-qm-slate-tint', icon: 'text-qm-slate ring-qm-slate/25', number: 'border-qm-slate/30 text-qm-slate' },
  pink: { strip: 'bg-pink-300 dark:bg-pink-700', header: 'from-pink-50 dark:from-pink-950/40', icon: 'text-pink-600 ring-pink-300/40 dark:text-pink-300 dark:ring-pink-300/25', number: 'border-pink-300/50 text-pink-600 dark:border-pink-300/30 dark:text-pink-300' },
};

export type FormCardProps = {
  n: number;
  accent: FormCardAccent;
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
};

/** Shared two-part card used by request and help desk forms. */
export function FormCard({ n, accent, icon: Icon, title, description, children, className }: FormCardProps) {
  const colors = accents[accent];
  const titleId = `section-${n}-title`;

  return (
    <section aria-labelledby={titleId} style={{ containerType: 'inline-size' }} className={cx('overflow-hidden rounded-xl border border-qm-border bg-qm-card shadow-[0_1px_2px_rgba(23,36,59,0.05)] dark:shadow-none', className)}>
      <header className={cx('relative flex items-center gap-3 border-b border-qm-border bg-linear-to-r to-qm-card py-3.5 pl-5 pr-4', colors.header)}>
        <span aria-hidden className={cx('absolute inset-y-0 left-0 w-1', colors.strip)} />
        <span className={cx('flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-qm-card ring-1', colors.icon)}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="text-sm font-bold leading-5 text-qm-text">{title}</h2>
          <p className="text-xs leading-4 text-qm-muted">{description}</p>
        </div>
        <span aria-hidden className={cx('ml-auto flex size-7 shrink-0 items-center justify-center rounded-full border bg-qm-card text-[11px] font-bold', colors.number)}>
          {String(n).padStart(2, '0')}
        </span>
      </header>
      <div className="request-fields-grid grid grid-cols-1 gap-x-4 gap-y-4 p-5">{children}</div>
    </section>
  );
}
```

## `src/config/requestFormStyles.ts`

```ts
export const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');
export const enter = 'animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none';
export const pageGutter = 'px-4 min-[720px]:px-8 min-[1200px]:px-9';
export const controlBase = 'h-10 w-full rounded-lg border border-qm-input bg-qm-card px-3 text-sm text-qm-text shadow-none placeholder:text-qm-placeholder focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 aria-invalid:border-qm-error aria-invalid:ring-qm-error/20 read-only:cursor-default read-only:bg-qm-page read-only:text-qm-muted disabled:cursor-not-allowed disabled:opacity-60';
export const areaBase = 'min-h-[85px] w-full resize-y rounded-lg border border-qm-input bg-qm-card px-3 py-2.5 text-sm text-qm-text shadow-none placeholder:text-qm-placeholder focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 aria-invalid:border-qm-error aria-invalid:ring-qm-error/20';
export const selectBase = `${controlBase} justify-between data-[size=default]:h-10 data-[placeholder]:text-qm-placeholder`;
export const reveal = 'animate-in fade-in slide-in-from-top-1 duration-300 motion-reduce:animate-none';
export const span2 = 'min-[720px]:col-span-2';
export const spanAll = 'col-span-full';
export const a11y = (id: string, error?: string, required?: boolean) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : undefined,
  'aria-required': required ? true : undefined,
});

```

## `src/components/forms/RequestSidebar.tsx`

```tsx
import { Circle, CircleCheck, Lightbulb } from 'lucide-react';
import { cx } from '@/config/requestFormStyles';

export type ChecklistItem = { label: string; done: boolean };

type RequestSidebarProps = {
  completed: number;
  total: number;
  items: ChecklistItem[];
  tip: string;
};

function SidebarCard({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-qm-border bg-qm-card p-4 shadow-[0_1px_2px_rgba(23,36,59,0.05)] dark:shadow-none">{children}</div>;
}

export default function RequestSidebar({ completed, total, items, tip }: RequestSidebarProps) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <aside aria-label="Request summary" className="grid gap-4 min-[720px]:grid-cols-3 min-[1200px]:sticky min-[1200px]:top-20 min-[1200px]:grid-cols-1">
      <SidebarCard>
        <h3 className="text-sm font-bold text-qm-text">Request overview</h3>
        <div className="mt-3 flex items-baseline justify-between text-xs">
          <span className="font-semibold text-qm-muted">Required fields completed</span>
          <span className="font-bold text-qm-text">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Required fields completed"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={completed}
          aria-valuetext={`${completed} of ${total} required fields completed`}
          className="mt-2 h-2 overflow-hidden rounded-full bg-qm-blue-tint"
        >
          <div className="h-full rounded-full bg-qm-blue transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-[11px] text-qm-muted">{completed} of {total} required fields completed</p>
      </SidebarCard>

      <SidebarCard>
        <h3 className="text-sm font-bold text-qm-text">Before you submit</h3>
        <ul className="mt-3 space-y-2.5">
          {items.map((item) => (
            <li key={item.label} className="flex items-start gap-2.5 text-xs leading-4 text-qm-text">
              {item.done ? <CircleCheck aria-hidden className="mt-px size-4 shrink-0 text-qm-success" /> : <Circle aria-hidden className="mt-px size-4 shrink-0 text-qm-placeholder" />}
              <span>
                {item.label}
                <span className="sr-only">{item.done ? ' — done' : ' — pending'}</span>
              </span>
            </li>
          ))}
        </ul>
      </SidebarCard>

      <div className="rounded-xl border border-qm-blue/20 bg-qm-blue-tint p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-qm-blue">
          <Lightbulb aria-hidden className="size-4" />
          Helpful tip
        </h3>
        <p className="mt-1.5 text-xs leading-5 text-qm-text">{tip}</p>
      </div>
    </aside>
  );
}

/** Compact progress bar used in the request information strip. */
export function RequestProgress({ completed, total, className }: { completed: number; total: number; className?: string }) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <div className={cx('min-w-0', className)}>
      <div className="flex items-baseline justify-between text-[11px]">
        <span className="font-semibold text-qm-muted">Required fields completed</span>
        <span className="font-bold text-qm-text">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Required fields completed"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
        aria-valuetext={`${completed} of ${total} required fields completed`}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-qm-blue-tint"
      >
        <div className="h-full rounded-full bg-qm-blue transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

/** Inline "Before you submit" checklist used in the sticky action bar. */
export function RequestChecklist({ items, className }: { items: ChecklistItem[]; className?: string }) {
  return (
    <ul aria-label="Before you submit" className={cx('flex flex-wrap items-center gap-x-4 gap-y-1', className)}>
      {items.map((item) => (
        <li key={item.label} className={cx('flex items-center gap-1.5 text-xs', item.done ? 'text-qm-text' : 'text-qm-muted')}>
          {item.done ? <CircleCheck aria-hidden className="size-4 shrink-0 text-qm-success" /> : <Circle aria-hidden className="size-4 shrink-0 text-qm-placeholder" />}
          <span>
            {item.label}
            <span className="sr-only">{item.done ? ' — done' : ' — pending'}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
```

## `src/components/forms/RequestInformationBand.tsx`

```tsx
import type { ReactNode } from 'react';
import { resolve, type FieldDef } from '@/config/forms/types';
import { requestInformationFields } from '@/config/forms/requestInformation';
import type { RequestFormData } from '@/lib/requestForm';
import FieldRenderer from './FieldRenderer';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import { RequestProgress } from './RequestSidebar';

type RequestInformationBandProps = {
  heading?: ReactNode;
  completed: number;
  total: number;
  showProgress?: boolean;
};

function isStaticInfo(definition: FieldDef, form: RequestFormData) {
  const readOnly = resolve(definition.readOnly ?? false, { form });
  return definition.control !== 'select' && definition.control !== 'phone' &&
    (readOnly || definition.fixedValue !== undefined);
}

function getInfoValue(definition: FieldDef, form: RequestFormData) {
  const fixed = definition.fixedValue === undefined ? undefined : resolve(definition.fixedValue, { form });
  const value = String(fixed ?? form[definition.id] ?? '');
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  }
  return value || '\u2014';
}

export default function RequestInformationBand({ heading, completed, total, showProgress = true }: RequestInformationBandProps) {
  const api = useRequestFormContext();
  const { form } = api;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 pt-5">
      {heading && <div className="min-w-0">{heading}</div>}
      <section aria-label="Request information" className="flex min-w-0 flex-1 flex-wrap items-center gap-x-7 gap-y-2 rounded-xl border border-l-4 border-qm-border border-l-qm-slate bg-qm-card px-4 py-2.5 shadow-[0_1px_2px_rgba(23,36,59,0.05)] dark:shadow-none">
        {requestInformationFields.map((definition) => isStaticInfo(definition, form)
          ? <div key={String(definition.id)} className="min-w-0"><p className="text-[11px] leading-4 text-qm-muted">{resolve(definition.label, { form })}</p><p className="truncate text-[13px] font-bold leading-5 text-qm-text">{getInfoValue(definition, form)}</p></div>
          : <div key={String(definition.id)} className="grid w-44 min-w-0"><FieldRenderer def={definition} api={api} /></div>)}
        {showProgress && <RequestProgress completed={completed} total={total} className="w-full min-[720px]:ml-auto min-[720px]:w-[260px]" />}
      </section>
    </div>
  );
}

```

## `src/components/forms/FormActionBar.tsx`

```tsx
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cx, pageGutter } from '@/config/requestFormStyles';

type FormActionBarProps = {
  onCancel: () => void;
  onReset: () => void;
  submitLabel: string;
  /** The form's page width, e.g. `max-w-[1500px]`. */
  maxWidthClass: string;
  /** Optional left-aligned content, such as the complaint checklist. */
  leading?: ReactNode;
  showReset?: boolean;
};

export default function FormActionBar({ onCancel, onReset, submitLabel, maxWidthClass, leading, showReset = true }: FormActionBarProps) {
  return (
    <div className="sticky bottom-0 z-20 border-t border-qm-border bg-qm-card/90 backdrop-blur-md">
      <div className={cx('mx-auto flex w-full', maxWidthClass, 'flex-col gap-3 py-3', pageGutter)}>
        <div className="flex items-center justify-end gap-2.5 max-[719px]:[&>button]:flex-1">
          {leading}
          <Button type="button" variant="ghost" className="h-10 rounded-[9px] px-4 text-[13px] font-semibold text-qm-muted hover:bg-qm-page hover:text-qm-text" onClick={onCancel}>
            Cancel
          </Button>
          {showReset && <Button type="button" variant="outline" className="h-10 rounded-[9px] border-qm-input bg-qm-card px-4 text-[13px] font-semibold text-qm-text hover:bg-qm-page" onClick={onReset}>
            Reset form
          </Button>}
          <Button type="submit" className="h-10 rounded-[9px] bg-qm-blue px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(40,100,232,0.28)] transition-all hover:bg-qm-blue/90 focus-visible:ring-qm-blue/40 active:scale-[0.99]">
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

```

## `src/components/forms/RequestForm.tsx`

```tsx
import React, { useRef } from 'react';

import { type FormType, type RequestFormData } from '@/lib/requestForm';
import { cx, enter, pageGutter } from '@/config/requestFormStyles';
import { RequestChecklist } from './RequestSidebar';

import type { Request } from '@/types/requests';
import { useRequestFormState } from '@/hooks/useRequestFormState';
import { useRequestFormProgress } from '@/hooks/useRequestFormProgress';
import RequestInformationBand from './RequestInformationBand';
import ComplaintCallerLocationCards from './ComplaintCallerLocationCards';
import ComplaintCommonCards from './ComplaintCommonCards';
import ComplaintRoutingCard from './ComplaintRoutingCard';
import ComplaintCategoryDetails from './ComplaintCategoryDetails';
import FormActionBar from './FormActionBar';
import RequestFormProvider from './FormContext';

export type { RequestFormData };

type RequestFormProps = {
  formType: FormType;
  onCreated: (form: RequestFormData, id: string) => void;
  onCancel: () => void;
  requests?: Request[];
  /** Page title block shown at the left of the top band (complaint form). */
  heading?: React.ReactNode;
  initialValues?: RequestFormData;
  editMode?: boolean;
};

// ---------- Form ----------
export default function RequestForm({ formType, onCreated, onCancel, requests = [], heading, initialValues, editMode = false }: RequestFormProps) {
  const {
    formData,
    update,
    showErrors,
    phoneTouched,
    setPhoneTouched,
    phoneError,
    missing,
    requiredKeys,
    hasErrors,
    errorFor,
    reset: handleReset,
    submit: handleSubmit,
  } = useRequestFormState({ formType, onCreated, initialValues, editMode });
  const detailsRef = useRef<HTMLDivElement>(null);

  const f = formData;
  const scrollTo = (getTarget: () => HTMLElement | null) => {
    window.requestAnimationFrame(() => {
      const target = getTarget();
      if (!target) return;
      const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      target.style.scrollMarginTop = '6rem';
      target.scrollIntoView({ behavior, block: 'start' });
    });
  };
  const err = errorFor;
  const phoneMessage = showErrors || phoneTouched ? phoneError : '';

  const { total: totalRequired, completed: completedRequired, checklist, tip } = useRequestFormProgress({
    missing,
    requiredFields: requiredKeys,
    phoneError,
  });

  return (
    <RequestFormProvider value={{ form: f, formType, update, errorFor: err, requests, phoneMessage, setPhoneTouched, readOnly: editMode }}>
      <form onSubmit={handleSubmit} noValidate className={cx('flex w-full flex-1 flex-col', enter)}>
        <div className={cx('mx-auto w-full  flex-1 pb-8', pageGutter)}>
          <RequestInformationBand heading={heading} completed={completedRequired} total={totalRequired} showProgress={!editMode} />
          <div className="grid items-start gap-5">
            <div className="min-w-0 grid grid-cols-1 items-stretch gap-4 min-[720px]:grid-cols-2 min-[1200px]:grid-cols-3">
              <ComplaintCallerLocationCards />

              <ComplaintCommonCards tip={tip} scrollToDetails={() => scrollTo(() => detailsRef.current)} />

              <ComplaintCategoryDetails detailsRef={detailsRef} scrollTo={scrollTo} />
              <ComplaintRoutingCard showErrors={showErrors} hasErrors={hasErrors} />
            </div>
          </div>
        </div>

        <FormActionBar
          onCancel={onCancel}
          onReset={handleReset}
          submitLabel={editMode ? 'Save updates' : 'Create request'}
          maxWidthClass="max-w-[1500px]"
          leading={editMode ? undefined : <RequestChecklist items={checklist} className="mr-auto max-[899px]:hidden" />}
          showReset={!editMode}
        />
      </form>
    </RequestFormProvider>
  );
}

```

## `src/components/forms/HelpDeskForm.tsx`

```tsx
import { ClipboardList, Paperclip, UserRound } from 'lucide-react';

import { AreaField, SelectField, TextField } from './requestFormFields';
import SectionRenderer from './SectionRenderer';
import { helpDeskRequestSection } from '@/config/forms/helpDesk';
import type { FieldApi } from '@/config/forms/types';
import { cx, enter, pageGutter, spanAll } from '@/config/requestFormStyles';
import { FormCard } from '@/components/FormCard';
import RequestSidebar, { type ChecklistItem } from './RequestSidebar';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import BackButton from '@/components/BackButton';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import { useHelpDeskFormState, type HelpDeskFormData, type Requester } from '@/hooks/useHelpDeskFormState';
import { helpDeskAssignees, mockRequester } from '@/config/helpDesk';
import FormActionBar from './FormActionBar';

export type { HelpDeskFormData, Requester };

type HelpDeskFormProps = {
  isDark: boolean;
  requestCount: number;
  countFlash: boolean;
  onToggleTheme: () => void;
  onCreated: (form: HelpDeskFormData, id: string, requester: Requester) => void;
  onCancel: () => void;
  onOpenRequest: () => void;
  onOpenMasters: () => void;
  onLogout: () => void;
  requester?: Requester; // later: comes from the login / SSO session
};

export default function HelpDeskForm({ isDark, requestCount, countFlash, onToggleTheme, onCreated, onCancel, onOpenRequest, onOpenMasters, onLogout, requester = mockRequester }: HelpDeskFormProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const { form: f, update, isMissing: missing, errorFor: err, isRequired, completed, requiredCount, submit: handleSubmit, reset: handleReset } =
    useHelpDeskFormState({ onCreated, requester });
  const requestApi: FieldApi<HelpDeskFormData> = { form: f, update, errorFor: err, isRequired };

  const checklist: ChecklistItem[] = [
    { label: 'Choose the department', done: !missing('department') },
    { label: 'Write a clear summary', done: !missing('summary') },
    { label: 'Describe the issue', done: !missing('description') },
  ];

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'dashboard' || page === 'requests') onCancel();
    else if (page === 'request') onOpenRequest();
    else if (page === 'masters') onOpenMasters();
  };

  return (
    <div className="flex min-h-screen flex-col bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={onCancel} label="Back to dashboard" />}
      />

      <WorkspaceSidebar wide={wide} expanded={expanded} drawerOpen={drawerOpen} setExpanded={setExpanded} setDrawerOpen={setDrawerOpen} menuWidth={menuWidth} requestCount={requestCount} countFlash={countFlash} activePage="helpDesk" onNavigate={handleSidebarNavigate} onLogout={onLogout} />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
      {/* Page title */}
      <div className={cx('mx-auto w-full max-w-[1600px] pb-5 pt-8', pageGutter)}>
        <p className="mb-4 text-xs font-medium text-qm-muted">Workspace <span className="mx-1">/</span> Help Desk <span className="mx-1">/</span> New request</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Log a Help Desk request</h1>
        <p className="mt-1.5 text-sm text-qm-muted">Choose a department and tell us what you need. It will be routed there automatically.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className={cx('flex w-full flex-1 flex-col', enter)}>
        <div className={cx('mx-auto w-full max-w-[1600px] flex-1 pb-8', pageGutter)}>
          <div className="grid items-start gap-5 min-[1200px]:grid-cols-[minmax(0,1fr)_285px]">
            <div className="min-w-0 space-y-4">
              <FormCard n={1} accent="blue" icon={UserRound} title="Requester" description="Filled from your login.">
                <TextField id="employeeId" label="Employee ID" value={requester.employeeId} readOnly />
                <TextField id="requesterName" label="Name" value={requester.name} readOnly />
                <TextField id="requesterEmail" label="Official email" value={requester.email} readOnly />
                <TextField id="requesterPhone" label="Phone" value={requester.phone} readOnly />
                <TextField id="requesterDepartment" label="Your department" value={requester.department} readOnly />
                <TextField id="branch" label="Branch / location" value={requester.branch} readOnly />
              </FormCard>

              <SectionRenderer section={helpDeskRequestSection} api={requestApi} />

              <FormCard n={3} accent="amber" icon={ClipboardList} title="Assignment & follow-up" description="Set an expected due date and assign an owner.">
                <TextField id="expectedDueDate" label="Expected due date" type="date" value={f.expectedDueDate} onChange={(e) => update({ expectedDueDate: e.target.value })} />
                <SelectField id="assignee" label="Assign to" value={f.assignee} onChange={(name) => {
                  const selected = helpDeskAssignees.find((person) => person.name === name);
                  update({ assignee: name, assigneeDepartment: selected?.department ?? '' });
                }} options={helpDeskAssignees.map(({ name }) => name)} placeholder="Select assignee" />
                <SelectField id="assigneeDepartment" label="Assignee department" value={f.assigneeDepartment} onChange={() => undefined} options={f.assigneeDepartment ? [f.assigneeDepartment] : []} placeholder="Shown after selecting an assignee" disabled={!f.assignee} />
                <AreaField id="followUpMessage" label="Follow-up message" wrapperClass={spanAll} value={f.followUpMessage} disabled />
              </FormCard>

              <FormCard n={4} accent="slate" icon={Paperclip} title="Ticket information" description="System-filled details for this ticket.">
                <TextField id="ticketId" label="Ticket ID" value={f.ticketId} readOnly />
                <TextField id="ticketStatus" label="Status" value="Open" readOnly />
              </FormCard>
            </div>

            <RequestSidebar
              completed={completed}
              total={requiredCount}
              items={checklist}
              tip="Pick the department that should handle your request. It will be routed there automatically."
            />
          </div>
        </div>

        <FormActionBar
          onCancel={onCancel}
          onReset={handleReset}
          submitLabel="Create ticket"
          maxWidthClass="max-w-[1600px]"
        />
      </form>
      </main>
    </div>
  );
}
     

```

## `src/components/forms/SectionRenderer.tsx`

```tsx
import { Fragment, type ReactNode } from 'react';
import { FormCard } from '@/components/FormCard';
import { resolve, type FieldApi, type SectionDef, type SlotName } from '@/config/forms/types';
import FieldRenderer from './FieldRenderer';

type SectionRendererProps<D> = {
  section: SectionDef<D>;
  api: FieldApi<D>;
  className?: string;
  /** Bespoke slot nodes keyed by the name used in `section.extras`. */
  slots?: Partial<Record<SlotName, ReactNode>>;
};

/** Renders one config section as a FormCard, fields plus any registered slots. */
export default function SectionRenderer<D>({ section, api, className, slots = {} }: SectionRendererProps<D>) {
  const ctx = { form: api.form, formType: api.formType };
  const sectionApi = api.readOnly
    ? { ...api, readOnly: section.id !== 'routing', editableSection: section.id === 'routing' }
    : api;
  if (section.visible && !section.visible(ctx)) return null;

  const extras = (section.extras ?? []).filter((extra) => !extra.visible || extra.visible(ctx));
  const before = (fieldId: string) =>
    extras.filter((extra) => extra.before === fieldId).map((extra) => extra.slot);
  const trailing = extras.filter((extra) => !extra.before).map((extra) => extra.slot);

  return (
    <FormCard
      n={resolve(section.n, ctx)}
      accent={section.accent}
      icon={section.icon}
      title={section.title}
      description={section.description}
      className={className}
    >
      {section.fields.map((def, index) => (
        <Fragment key={`${String(def.id)}-${index}`}>
          {/* A slot lands before the first field with that id: a later, mutually exclusive
              field can repeat the id (repair vs. query block) without duplicating the slot. */}
          {section.fields.findIndex((field) => field.id === def.id) === index &&
            before(String(def.id)).map((slot, slotIndex) => (
              <Fragment key={`${slot}-${slotIndex}`}>{slots[slot]}</Fragment>
            ))}
          <FieldRenderer def={def} api={sectionApi} />
        </Fragment>
      ))}
      {trailing.map((slot, index) => (
        <Fragment key={`${slot}-${index}`}>{slots[slot]}</Fragment>
      ))}
    </FormCard>
  );
}

```

## `src/components/forms/FieldRenderer.tsx`

```tsx
import { cx, span2, spanAll } from '@/config/requestFormStyles';
import { resolve, type FieldApi, type FieldDef } from '@/config/forms/types';
import { AreaField, PhoneField, SelectField, TextField } from './requestFormFields';
import { useMasterOptions } from '@/hooks/useMasterOptions';

type FieldRendererProps<D> = { def: FieldDef<D>; api: FieldApi<D> };

/** Renders one config field through the shared field primitives. */
export default function FieldRenderer<D>({ def, api }: FieldRendererProps<D>) {
  const masterOptions = useMasterOptions();
  const { form, update, errorFor, isRequired } = api;
  const ctx = { form, formType: api.formType };
  if (def.visible && !def.visible(ctx)) return null;

  const stored = String(form[def.id] ?? '');
  const value = stored || (def.defaultValue?.(ctx) ?? '');
  const readOnly = api.editableSection ? false : api.readOnly || resolve(def.readOnly ?? false, ctx);
  const change = (raw: string) => {
    const next = def.sanitize?.(raw) ?? raw;
    // The computed key is always a key of D, which TS cannot prove for a generic D.
    update({ [def.id]: next, ...def.sideEffects?.(raw, ctx) } as Partial<D>);
  };
  const common = {
    id: String(def.id),
    label: resolve(def.label, ctx),
    required: isRequired(def.id),
    error: def.error ? def.error(api) : errorFor(def.id),
    wrapperClass: cx(
      `request-field-${String(def.id)}`,
      def.span === 'all' ? spanAll : def.span === '2' ? span2 : undefined,
    ),
  };

  if (def.control === 'select') {
    const configuredOptions = resolve(def.options ?? [], ctx);
    const options = def.masterOptionKey
      ? masterOptions.getOptions(def.masterOptionKey, def.masterOptionParent?.(ctx), configuredOptions)
      : configuredOptions;
    return (
      <SelectField
        {...common}
        value={value}
        onChange={change}
        options={options}
        placeholder={def.placeholder ?? ''}
        disabled={readOnly}
      />
    );
  }

  if (def.control === 'textarea') {
    return (
      <AreaField
        {...common}
        value={value}
        placeholder={def.placeholder}
        readOnly={readOnly}
        onChange={(event) => change(event.target.value)}
      />
    );
  }

  if (def.control === 'phone') {
    return (
      <PhoneField
        {...common}
        value={value}
        onChange={change}
        readOnly={readOnly}
        onBlur={def.onBlur ? () => def.onBlur?.(api) : undefined}
      />
    );
  }

  if (def.control === 'file') {
    return (
      <TextField
        {...common}
        type="file"
        multiple
        disabled={readOnly}
        onChange={(event) =>
          change(Array.from(event.target.files ?? []).map((file) => file.name).join(', '))
        }
      />
    );
  }

  return (
    <TextField
      {...common}
      // Plain text inputs carried no type attribute before the migration; keep it that way.
      type={def.control === 'text' ? undefined : def.control}
      value={value}
      placeholder={def.placeholder}
      min={def.min}
      step={def.step}
      inputMode={def.inputMode}
      readOnly={readOnly}
      onChange={(event) => change(event.target.value)}
    />
  );
}

```

## `src/components/forms/requestFormFields.tsx`

```tsx
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { normalizeIndianNumber } from '@/lib/requestForm';
import { a11y, areaBase, controlBase, cx, selectBase } from '@/config/requestFormStyles';

type FieldProps = { id: string; label: string; required?: boolean; error?: string; className?: string; children: React.ReactNode };
function Field({ id, label, required, error, className, children }: FieldProps) {
  return <div className={cx('min-w-0', className)}>
    <Label htmlFor={id} className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
      {label}{required && <><span aria-hidden className="text-qm-error">*</span><span className="sr-only"> (required)</span></>}
    </Label>
    {children}
    {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-[11px] font-medium leading-4 text-qm-error">{error}</p>}
  </div>;
}

type WrapperProps = { id: string; label: string; required?: boolean; error?: string; wrapperClass?: string };
type TextFieldProps = Omit<React.ComponentProps<'input'>, 'id'> & WrapperProps & { onValueChange?: (value: string) => void };
export function TextField({ id, label, required, error, wrapperClass, className, onValueChange, ...input }: TextFieldProps) {
  return <Field id={id} label={label} required={required} error={error} className={wrapperClass}>
    <Input id={id} {...a11y(id, error, required)} className={cx(controlBase, className)} {...input} onChange={(event) => {
      input.onChange?.(event);
      onValueChange?.(event.target.value);
    }} />
  </Field>;
}

type AreaFieldProps = Omit<React.ComponentProps<'textarea'>, 'id'> & WrapperProps & { onValueChange?: (value: string) => void };
export function AreaField({ id, label, required, error, wrapperClass, className, onValueChange, ...area }: AreaFieldProps) {
  return <Field id={id} label={label} required={required} error={error} className={wrapperClass}>
    <Textarea id={id} {...a11y(id, error, required)} className={cx(areaBase, className)} {...area} onChange={(event) => {
      area.onChange?.(event);
      onValueChange?.(event.target.value);
    }} />
  </Field>;
}

type SelectFieldProps = WrapperProps & { value: string; onChange: (value: string) => void; onValueChange?: (value: string) => void; options: string[]; placeholder: string; disabled?: boolean; children?: React.ReactNode };
export function SelectField({ id, label, value, onChange, onValueChange, options, placeholder, required, error, disabled, wrapperClass, children }: SelectFieldProps) {
  return <Field id={id} label={label} required={required} error={error} className={wrapperClass}>
    <Select value={value} onValueChange={(next) => {
      onChange(next);
      onValueChange?.(next);
    }} disabled={disabled}>
      <SelectTrigger id={id} {...a11y(id, error, required)} className={selectBase}><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
    </Select>
    {children}
  </Field>;
}

export function PhoneField({ id = 'contactNumber', label, value, onChange, onValueChange, onBlur, error = '', required = false, readOnly = false }: { id?: string; label: string; value: string; onChange: (v: string) => void; onValueChange?: (v: string) => void; onBlur?: () => void; error?: string; required?: boolean; readOnly?: boolean }) {
  return <Field id={id} label={label} required={required} error={error}>
    <div className="flex">
      <span className="inline-flex h-10 shrink-0 items-center rounded-l-lg border border-r-0 border-qm-input bg-qm-page px-3 text-sm font-medium text-qm-muted">+91</span>
      <Input id={id} type="tel" inputMode="numeric" autoComplete="tel-national" {...a11y(id, error, required)}
        className={cx(controlBase, 'rounded-l-none')} value={value} onChange={(e) => {
          const next = normalizeIndianNumber(e.target.value);
          onChange(next);
          onValueChange?.(next);
        }}
        onBlur={onBlur} placeholder="98765 43210" readOnly={readOnly} />
    </div>
  </Field>;
}

```

## `src/components/forms/GemQuantityField.tsx`

```tsx
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { controlBase, cx, selectBase } from '@/config/requestFormStyles';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';

/** Optional quantity and unit controls presented as one grouped field. */
export default function GemQuantityField() {
  const { form, update, readOnly } = useRequestFormContext();

  return (
    <div className="min-w-0">
      <Label htmlFor="gemQuantity" className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
        Quantity <span className="text-qm-muted">(optional)</span>
      </Label>
      <div className="flex min-w-0">
        <Input
          id="gemQuantity"
          type="number"
          min="0"
          value={form.gemQuantity}
          onChange={(event) => update({ gemQuantity: event.target.value })}
          placeholder="Enter quantity"
          aria-label="Quantity"
          className={cx(controlBase, 'rounded-r-none')}
          disabled={readOnly}
        />
        <Select
          value={form.gemQuantityUnit}
          onValueChange={(gemQuantityUnit) => update({ gemQuantityUnit })}
          disabled={readOnly}
        >
          <SelectTrigger id="gemQuantityUnit" aria-label="Quantity unit" className={cx(selectBase, 'w-28 shrink-0 rounded-l-none border-l-0')}>
            <SelectValue placeholder="Unit" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MTR">MTR</SelectItem>
            <SelectItem value="PCS">PCS</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

```

## `src/components/forms/FormContext.tsx`

```tsx
import { useMemo, type ReactNode } from 'react';

import { getRequiredFields, type RequestFormData } from '@/lib/requestForm';
import { RequestFormContext, type RequestFormContextValue } from '@/hooks/useRequestFormContext';

type RequestFormProviderProps = {
  value: Omit<RequestFormContextValue, 'isRequired'>;
  children: ReactNode;
};

export default function RequestFormProvider({ value, children }: RequestFormProviderProps) {
  const { form, formType } = value;
  const required = useMemo(
    () => new Set<keyof RequestFormData>(getRequiredFields(formType, form)),
    [formType, form],
  );
  const contextValue = useMemo<RequestFormContextValue>(
    () => ({ ...value, isRequired: (field) => required.has(field) }),
    [value, required],
  );

  return <RequestFormContext.Provider value={contextValue}>{children}</RequestFormContext.Provider>;
}

```

## `src/components/forms/ComplaintCallerLocationCards.tsx`

```tsx
import { callerLocationSections } from '@/config/forms/callerLocation';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';

export default function ComplaintCallerLocationCards() {
  const api = useRequestFormContext();
  return (
    <SectionRenderer
      section={callerLocationSections.callerDetails}
      api={api}
      className="col-span-full"
    />
  );
}

```

## `src/components/forms/ComplaintCommonCards.tsx`

```tsx
import { complaintSections } from '@/config/forms/complaint';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';
import {
  CategoryPicker,
  NaturePicker,
} from './complaintCardSlots';

type ComplaintCommonCardsProps = {
  tip: string;
  scrollToDetails: () => void;
};

export default function ComplaintCommonCards({ tip, scrollToDetails }: ComplaintCommonCardsProps) {
  const api = useRequestFormContext();
  return (
    <>
      <SectionRenderer
        section={complaintSections.requestType}
        api={api}
        className="col-span-full request-type-card"
        slots={{
          naturePicker: <NaturePicker tip={tip} />,
          categoryPicker: <CategoryPicker scrollToDetails={scrollToDetails} />,
        }}
      />
    </>
  );
}

```

## `src/components/forms/ComplaintCategoryDetails.tsx`

```tsx
import { useEffect, type RefObject } from 'react';

import { sectionsForCategory } from '@/config/forms/categories';
import { cx, reveal } from '@/config/requestFormStyles';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';
import { RequestPathPicker } from './categoryDetailsSlots';
import GemQuantityField from './GemQuantityField';

type ComplaintCategoryDetailsProps = {
  detailsRef: RefObject<HTMLDivElement | null>;
  scrollTo: (getTarget: () => HTMLElement | null) => void;
};

export default function ComplaintCategoryDetails({ detailsRef, scrollTo }: ComplaintCategoryDetailsProps) {
  const api = useRequestFormContext();
  const { category } = api.form;
  const sections = sectionsForCategory(category);

  useEffect(() => {
    if (category === 'Coupon' && !api.form.registeredMobile && api.form.contactNumber) {
      api.update({ registeredMobile: api.form.contactNumber });
    }
    if (category === 'Coupon' && !api.form.programme) {
      api.update({ programme: 'Utsav' });
    }
  }, [api.form.contactNumber, api.form.programme, api.form.registeredMobile, api.update, category]);

  if (!category || !sections.length) return null;

  return (
    <div ref={detailsRef} className={cx('col-span-full scroll-mt-24 space-y-4', reveal)}>
      {sections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          api={api}
          slots={{ requestPathPicker: <RequestPathPicker scrollTo={scrollTo} />, gemQuantity: <GemQuantityField /> }}
        />
      ))}
    </div>
  );
}

```

## `src/components/forms/ComplaintRoutingCard.tsx`

```tsx
import { complaintSections } from '@/config/forms/complaint';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';
import { RequiredFieldsFooter } from './complaintCardSlots';

type ComplaintRoutingCardProps = {
  showErrors: boolean;
  hasErrors: boolean;
};

export default function ComplaintRoutingCard({ showErrors, hasErrors }: ComplaintRoutingCardProps) {
  const api = useRequestFormContext();
  return (
    <SectionRenderer
      section={complaintSections.routing}
      api={api}
      className="col-span-full"
      slots={{ requirementNotices: <RequiredFieldsFooter showErrors={showErrors} hasErrors={hasErrors} /> }}
    />
  );
}

```

## `src/components/forms/complaintCardSlots.tsx`

```tsx
import { Lightbulb } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cx, spanAll } from '@/config/requestFormStyles';
import { categories, categoryRouting } from '@/config/forms/categories';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';

const categoriesByNature: Record<string, string[]> = {
  Complaint: ['FMEG', 'Coupon', 'Marcomm'],
  Enquiry: ['FMEG', 'Enquiry', 'MVCC', 'GEM', 'Marcomm', 'Other'],
};

const natureOptions = ['Complaint', 'Enquiry'];
const hiddenCategories = new Set(['Verticals', 'Credit Note']);

/** Card 4 nature toggle; changing it keeps only a compatible category selected. */
export function NaturePicker({ tip }: { tip: string }) {
  const { form, update, errorFor, isRequired, readOnly } = useRequestFormContext();

  return (
    <div className="flex min-w-0 flex-wrap items-end gap-4">
      <div className="min-w-0 shrink-0" role="group" aria-labelledby="nature-label">
        <p id="nature-label" className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
          Nature
          {isRequired('nature') && <span aria-hidden className="text-qm-error">*</span>}
          <span className="sr-only"> (required)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {natureOptions.map((nature) => {
            const selected = form.nature === nature;
            const category = categoriesByNature[nature].includes(form.category) ? form.category : '';
            const requestSubType = category === 'FMEG' ? (nature === 'Complaint' ? 'Repair/Replacement' : 'Other Query') : '';
            const redirectTo = category
              ? category === 'FMEG' && requestSubType === 'Repair/Replacement'
                ? 'Service Team'
                : categoryRouting[category]
              : '';

            return (
              <Button
                key={nature}
                id={nature === 'Complaint' ? 'nature' : undefined}
                type="button"
                variant="outline"
                aria-pressed={selected}
                disabled={readOnly}
                className={cx(
                  'h-10 rounded-lg px-4 text-[13px] font-semibold shadow-none transition-colors',
                  selected ? 'border-qm-violet bg-qm-violet text-white hover:bg-qm-violet/90 hover:text-white' : 'border-qm-input bg-qm-card text-qm-text hover:bg-qm-violet-tint hover:text-qm-text',
                )}
                onClick={() => update({ nature, category, requestSubType, redirectTo })}
              >
                {nature}
              </Button>
            );
          })}
        </div>
        {errorFor('nature') && (
          <p id="nature-error" role="alert" className="mt-1.5 text-[11px] font-medium text-qm-error">
            {errorFor('nature')}
          </p>
        )}
      </div>
      <RequirementTip text={tip} />
    </div>
  );
}

/** Card 4 category button group; selecting FMEG also chooses its nature-specific request path. */
export function CategoryPicker({ scrollToDetails }: { scrollToDetails: () => void }) {
  const { form, update, errorFor, isRequired, readOnly } = useRequestFormContext();
  const enabledCategories = categoriesByNature[form.nature] ?? [];
  const visibleCategories = categories.filter(({ name }) => !hiddenCategories.has(name));
  const orderedCategories = [
    ...visibleCategories.filter(({ name }) => enabledCategories.includes(name)),
    ...visibleCategories.filter(({ name }) => !enabledCategories.includes(name)),
  ];

  return (
    <div className="min-w-0 request-category-picker" role="group" aria-labelledby="category-label">
      <p id="category-label" className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
        Category
        {isRequired('category') && <span aria-hidden className="text-qm-error">*</span>}
        <span className="sr-only"> (required)</span>
      </p>
      <div className="flex flex-wrap justify-start gap-2">
        {orderedCategories.map(({ name: category }) => {
          const selected = form.category === category;
          const disabled = !enabledCategories.includes(category);
          return (
            <Button
              key={category}
              id={category === 'FMEG' ? 'category' : undefined}
              type="button"
              variant="outline"
              aria-pressed={selected}
              disabled={readOnly || disabled}
              className={cx(
                'h-10 rounded-lg px-4 text-[13px] font-semibold shadow-none transition-colors active:scale-[0.98]',
                selected ? 'border-qm-violet bg-qm-violet text-white hover:bg-qm-violet/90 hover:text-white' : 'border-qm-input bg-qm-card text-qm-text hover:bg-qm-violet-tint hover:text-qm-text',
              )}
              onClick={() => {
                const requestSubType = category === 'FMEG'
                  ? form.nature === 'Complaint' ? 'Repair/Replacement' : 'Other Query'
                  : '';
                const redirectTo = category === 'FMEG' && requestSubType === 'Repair/Replacement'
                  ? 'Service Team'
                  : categoryRouting[category];
                update({ category, requestSubType, redirectTo });
                scrollToDetails();
              }}
            >
              {category === 'Enquiry' ? 'Sales Enquiry' : category}
            </Button>
          );
        })}
      </div>
      {errorFor('category') && (
        <p id="category-error" role="alert" className="mt-1.5 text-[11px] font-medium text-qm-error">
          {errorFor('category')}
        </p>
      )}
    </div>
  );
}

/** Card 1 earlier-requests notice, shown once the caller number is complete. */
export function ContactHistoryNotice() {
  const { form, requests } = useRequestFormContext();
  if (form.contactNumber.length !== 10) return null;
  const earlier = requests.filter((request) => request.contactNumber === form.contactNumber);

  return (
    <div className={cx(spanAll, 'rounded-lg border border-qm-blue/20 bg-qm-blue-tint px-3 py-2 text-xs text-qm-text')} role="status">
      This number has {earlier.length} earlier {earlier.length === 1 ? 'request' : 'requests'}, {earlier.filter((request) => request.status !== 'Closed').length} still open.
    </div>
  );
}

/** Card 3 Marketing follow-up status line, shown after "Purchase requirement = Yes". */
export function MarketingFollowUpNotice() {
  const { form } = useRequestFormContext();
  if (form.productRequirement !== 'Yes') return null;

  return (
    <p className={cx(spanAll, 'text-xs text-qm-muted')} role="status">
      This request will also be flagged for Marketing follow-up.
    </p>
  );
}

/** Card 4 lightbulb tip. */
export function RequirementTip({ text }: { text: string }) {
  return (
    <div className="flex min-w-[220px] flex-1 items-start gap-2 rounded-[10px] border border-qm-blue/20 bg-qm-blue-tint px-3 py-2.5 text-xs leading-5 text-qm-text">
      <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-qm-blue" />
      <span className="text-right">{text}</span>
    </div>
  );
}

/** Card 5 footer: required-field reminder plus the submit-warning line. */
export function RequiredFieldsFooter({ showErrors, hasErrors }: { showErrors: boolean; hasErrors: boolean }) {
  return (
    <p className={cx(spanAll, 'text-xs leading-4 text-qm-muted')} aria-live="polite">
      {showErrors && hasErrors ? (
        <span className="font-semibold text-qm-error">Some required fields need attention. </span>
      ) : null}
      Fields marked <span aria-hidden className="font-bold text-qm-error">*</span>
      <span className="sr-only">with an asterisk</span> are required. Review the details before creating the request.
    </p>
  );
}

```

## `src/components/forms/categoryDetailsSlots.tsx`

```tsx
import { Button } from '@/components/ui/button';
import { categoryRouting } from '@/config/forms/categories';
import { cx, spanAll } from '@/config/requestFormStyles';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';

const requestPaths = ['Repair/Replacement', 'Other Query'];

/** Card 7 request-path button group; also resets the default route for the chosen path. */
export function RequestPathPicker({ scrollTo }: { scrollTo: (getTarget: () => HTMLElement | null) => void }) {
  const { form, update, readOnly } = useRequestFormContext();
  const visiblePaths =
    form.category === 'FMEG' && form.nature === 'Complaint'
      ? ['Repair/Replacement']
      : form.category === 'FMEG' && form.nature === 'Enquiry'
        ? ['Other Query']
        : requestPaths;

  return (
    <div className={cx(spanAll, 'flex flex-wrap gap-2')} role="group" aria-label="Request path">
      {visiblePaths.map((kind) => (
        <Button
          key={kind}
          type="button"
          variant="outline"
          aria-pressed={form.requestSubType === kind}
          disabled={readOnly}
          className={cx(
            'h-10 rounded-lg px-4 text-[13px] font-semibold',
            form.requestSubType === kind ? 'border-qm-violet bg-qm-violet text-white' : 'border-qm-input bg-qm-card text-qm-text',
          )}
          onClick={() => {
            update({ requestSubType: kind, redirectTo: kind === 'Repair/Replacement' ? 'Service Team' : categoryRouting[form.category] });
            const firstFieldId = kind === 'Repair/Replacement' ? 'productGroup' : 'queryType';
            scrollTo(() => document.getElementById(firstFieldId));
          }}
        >
          {kind}
        </Button>
      ))}
    </div>
  );
}

```

## `src/components/ui/button.tsx`

```tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button }

```

## `src/components/ui/card.tsx`

```tsx
import * as React from "react"
import { cn } from "cn"

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex p-4 flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-6 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}

```

## `src/components/ui/input.tsx`

```tsx
import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }

```

## `src/components/ui/label.tsx`

```tsx
import * as React from "react"
import { cn } from "cn"
import { Label as LabelPrimitive } from "radix-ui"

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }

```

## `src/components/ui/select.tsx`

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"
import { Select as SelectPrimitive } from "radix-ui"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react"

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "item-aligned",
  align = "center",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-align-trigger={position === "item-aligned"}
        className={cn("relative z-50 max-h-(--radix-select-content-available-height) min-w-36 origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", position ==="popper"&&"data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1", className )}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          data-position={position}
          className={cn(
            "data-[position=popper]:h-(--radix-select-trigger-height) data-[position=popper]:w-full data-[position=popper]:min-w-(--radix-select-trigger-width)",
            position === "popper" && ""
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="pointer-events-none" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon
      />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon
      />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}

```

## `src/components/ui/textarea.tsx`

```tsx
import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

```

## `src/data/demoRequests.ts`

```ts
import type { Request, Status } from '@/types/requests';

export const demoRequests: Request[] = [
  { id: 'QMS-2401', callerName: 'Ananya Sharma', callerType: 'Dealer', contactNumber: '98765 43210', city: 'Pune, Maharashtra', category: 'FMEG', redirectTo: 'FMEG Head / Service Team', description: 'Mixer grinder replacement is still pending after the service visit.', status: 'Open', ageHours: 57, createdLabel: '2 days ago' },
  { id: 'QMS-2398', callerName: 'Rohit Mehta', callerType: 'Customer', contactNumber: '98220 11442', city: 'Jaipur, Rajasthan', category: 'Credit Note', redirectTo: 'Dispatch / Finance', description: 'Credit note not received for the returned order.', status: 'Open', ageHours: 49, createdLabel: '2 days ago' },
  { id: 'QMS-2396', callerName: 'Priya Nair', callerType: 'Vendor', contactNumber: '98470 22119', city: 'Kochi, Kerala', category: 'Marcomm', redirectTo: 'Marketing Head', description: 'Request for the updated product catalogue and campaign assets.', status: 'Open', ageHours: 8, createdLabel: 'Today, 9:42 AM' },
  { id: 'QMS-2393', callerName: 'Sandeep Kumar', callerType: 'Dealer', contactNumber: '98100 55771', city: 'Noida, Uttar Pradesh', category: 'FMEG', redirectTo: 'FMEG Head / Service Team', description: 'Service partner is checking availability of the replacement unit.', status: 'Pending at', ageHours: 61, createdLabel: '3 days ago' },
  { id: 'QMS-2390', callerName: 'Meera Iyer', callerType: 'Customer', contactNumber: '98401 90332', city: 'Chennai, Tamil Nadu', category: 'Enquiry', redirectTo: 'Handled at Call Desk', description: 'Asked for the nearest authorised service centre.', status: 'Pending at', ageHours: 21, createdLabel: 'Yesterday, 1:15 PM' },
  { id: 'QMS-2387', callerName: 'Arjun Patel', callerType: 'Dealer', contactNumber: '98980 33104', city: 'Ahmedabad, Gujarat', category: 'Credit Note', redirectTo: 'Dispatch / Finance', description: 'Invoice copy shared with finance for credit note processing.', status: 'Pending at', ageHours: 46, createdLabel: '2 days ago' },
  { id: 'QMS-2384', callerName: 'Kavita Rao', callerType: 'Customer', contactNumber: '98450 67122', city: 'Bengaluru, Karnataka', category: 'FMEG', redirectTo: 'FMEG Head / Service Team', description: 'Service request completed and customer confirmed resolution.', status: 'Closed', ageHours: 30, createdLabel: 'Yesterday, 10:20 AM' },
  { id: 'QMS-2379', callerName: 'Dev Malhotra', callerType: 'Vendor', contactNumber: '98111 78021', city: 'Gurugram, Haryana', category: 'Coupons', redirectTo: 'Handled at Call Desk', description: 'Coupon redemption details explained over the phone.', status: 'Closed', ageHours: 12, createdLabel: 'Yesterday, 4:05 PM' },
];

export const columns: { status: Status; hint: string; color: string }[] = [
  { status: 'Open', hint: 'Needs attention', color: 'bg-qm-amber' },
  { status: 'Pending at', hint: 'With another team', color: 'bg-qm-blue' },
  { status: 'Closed', hint: 'Resolved requests', color: 'bg-qm-green' },
];

```

## `src/config/forms/requestInformation.ts`

```ts
import type { FieldDef } from './types';

/**
 * The request-information strip above the form. Entries with a `fixedValue` or with
 * `readOnly` are rendered as static text, the rest stay editable.
 */
export const requestInformationFields: Array<FieldDef> = [
  { id: 'requestId', label: 'Request ID', control: 'text' },
  { id: 'openDate', label: 'Open date and time', control: 'datetime-local' },
  { id: 'createdBy', label: 'Created by', control: 'text' },
  { id: 'ticketStatus', label: 'Initial status', control: 'text', readOnly: true, fixedValue: 'Open' },
  { id: 'sourceRef', label: 'Call or chat reference', control: 'text', readOnly: true },
];

```

## `src/config/forms/types.ts`

```ts
import type { LucideIcon } from 'lucide-react';
import type { FormType, RequestFormData } from '@/lib/requestForm/model.ts';

/**
 * Everything a field or section predicate is allowed to look at. `formType` is absent for
 * forms that do not have one (the help desk form is not a `FormType`).
 */
export type Ctx<D = RequestFormData> = { form: D; formType?: FormType };

/** The state a section's fields read from and write to. */
export type FieldApi<D = RequestFormData> = {
  form: D;
  formType?: FormType;
  update: (patch: Partial<D>) => void;
  errorFor: (id: keyof D) => string;
  isRequired: (id: keyof D) => boolean;
  /** Phone validation message; only the complaint form context provides it. */
  phoneMessage?: string;
  setPhoneTouched?: (touched: boolean) => void;
  /** Locks all sections except the explicitly editable section in request edit mode. */
  readOnly?: boolean;
  /** Lets an explicitly editable section override a field's create-time read-only rule. */
  editableSection?: boolean;
};
/** A value, or a function that derives it from the current form state. */
export type Maybe<T, D = RequestFormData> = T | ((c: Ctx<D>) => T);

export type FieldControl =
  | 'text'
  | 'textarea'
  | 'select'
  | 'date'
  | 'datetime-local'
  | 'number'
  | 'tel'
  | 'email'
  | 'phone'
  | 'file';

export type FieldDef<D = RequestFormData> = {
  id: keyof D;
  label: Maybe<string, D>;
  control: FieldControl;
  options?: Maybe<string[], D>;
  /** Connects this select to a managed option list. */
  masterOptionKey?: string;
  /** Parent selection used for dependent master option lists. */
  masterOptionParent?: (c: Ctx<D>) => string;
  placeholder?: string;
  span?: 'all' | '2';
  min?: string;
  step?: string;
  inputMode?: 'numeric';
  /** Also used as `disabled` for selects. */
  readOnly?: Maybe<boolean, D>;
  /** Value shown when the stored value is empty (e.g. a computed default date). */
  defaultValue?: (c: Ctx<D>) => string;
  /** Renders the field as static text with this value instead of an input. */
  fixedValue?: Maybe<string, D>;
  /** Overrides where the field's error text comes from (the phone validator). */
  error?: (api: FieldApi<D>) => string;
  /** Extra blur handling for a field primitive that supports it (the phone field). */
  onBlur?: (api: FieldApi<D>) => void;
  /** Defaults to visible; hidden fields are also skipped by the derived required set. */
  visible?: (c: Ctx<D>) => boolean;
  /** Defaults to false. */
  required?: Maybe<boolean, D>;
  sanitize?: (raw: string) => string;
  sideEffects?: (value: string, c: Ctx<D>) => Partial<D>;
};

export type SectionAccent = 'blue' | 'green' | 'violet' | 'amber' | 'slate' | 'pink';

/** Bespoke pieces that stay real components, embedded into a section by name. */
export type SlotName = 'naturePicker' | 'categoryPicker' | 'requestPathPicker' | 'contactHistory' | 'requirementNotices' | 'gemQuantity';

export type SectionDef<D = RequestFormData> = {
  id: string;
  n: Maybe<number, D>;
  accent: SectionAccent;
  icon: LucideIcon;
  title: string;
  description: string;
  visible?: (c: Ctx<D>) => boolean;
  fields: Array<FieldDef<D>>;
  /**
   * Slots are rendered in list order. `before` names the field the slot must be
   * injected ahead of; without it the slot lands after the last field. `visible`
   * drops the entry; it is evaluated before `before`, so several placements of the
   * same slot can be declared and only the one that applies is kept.
   */
  extras?: Array<{
    slot: SlotName;
    before?: string;
    visible?: (c: Ctx<D>) => boolean;
    /** Ids the slot's own control makes required; slots are not `FieldDef`s. */
    required?: Array<keyof D>;
  }>;
};

export const resolve = <T, D = RequestFormData>(v: Maybe<T, D>, c: Ctx<D>): T =>
  typeof v === 'function' ? (v as (c: Ctx<D>) => T)(c) : v;

export const digitsOnly = (max: number) => (s: string) => s.replace(/\D/g, '').slice(0, max);

```

## `src/config/forms/complaint.ts`

```ts
import { Route, Send } from 'lucide-react';

import { addHoursLocal, localDateTimeNow } from '@/lib/requestForm/helpers';
import { redirectOptions } from './categories';
import type { SectionDef } from './types';

const repairPathActive = (category: string, requestSubType: string) =>
  ['FMEG', 'Verticals'].includes(category) && requestSubType === 'Repair/Replacement';

/** Complaint cards 4 and 5: request type and routing. */
export const complaintSections = {
  requestType: {
    id: 'requestType',
    n: 2,
    accent: 'violet',
    icon: Route,
    title: 'Request type',
    description: 'Choose a category to show the relevant request details.',
    fields: [
      {
        id: 'priority',
        label: 'Priority',
        control: 'select',
        options: ['Normal', 'High', 'Urgent'],
        placeholder: 'Select priority',
        required: true,
      },
      { id: 'attachments', label: 'Attachment', control: 'file' },
    ],
    extras: [
      { slot: 'naturePicker', required: ['nature'], before: 'attachments' },
      { slot: 'categoryPicker', required: ['category'], before: 'attachments' },
    ],
  },
  routing: {
    id: 'routing',
    n: (c) => !c.form.category
      ? 3
      : c.form.category === 'FMEG' && c.form.requestSubType === 'Repair/Replacement'
        ? 5
        : 4,
    accent: 'slate',
    icon: Send,
    title: 'Routing & follow-up',
    description: 'Choose where this request goes and when to follow up.',
    fields: [
      {
        id: 'redirectTo',
        label: 'Redirect to',
        control: 'select',
        options: Array.from(new Set([...redirectOptions, 'Service Team'])),
        placeholder: 'Select a category first',
        required: true,
        readOnly: (c) => !c.form.category,
      },
      {
        id: 'complaintFollowUpDate',
        label: (c) =>
          repairPathActive(c.form.category, c.form.requestSubType)
            ? 'Follow-up due (48 hours after partner dispatch)'
            : 'Follow-up date',
        control: 'datetime-local',
        defaultValue: () => addHoursLocal(localDateTimeNow(), 48),
        readOnly: (c) => repairPathActive(c.form.category, c.form.requestSubType),
      },
      {
        id: 'ticketStatus',
        label: 'Ticket status',
        control: 'select',
        options: ['Open', 'Pending At', 'Closed'],
        placeholder: 'Select status',
      },
      {
        id: 'pendingAssignee',
        label: 'Pending at',
        control: 'text',
        placeholder: 'Enter assignee',
        required: true,
        visible: (c) => c.form.ticketStatus === 'Pending At',
      },
    ],
    extras: [{ slot: 'requirementNotices' }],
  },
} satisfies Record<string, SectionDef>;

```

## `src/config/forms/callerLocation.ts`

```ts
import { UserRound } from 'lucide-react';

import { OTHER_CITY, callerTypes } from '@/lib/constants';
import { getCities, getDistricts, states } from '@/config/indiaLocations';
import { isCreditNote, isFmegOrVerticals, isMarcomm, isRepair } from './categories/shared';
import { digitsOnly, type SectionDef } from './types';

const isBusinessCaller = (callerType: string) =>
  ['Dealer/Retailer', 'Distributor', 'Project buyer/Consultant'].includes(callerType);

/** Complaint card 1: caller, location, and contact preferences. */
export const callerLocationSections = {
  callerDetails: {
    id: 'callerDetails',
    n: 1,
    accent: 'blue',
    icon: UserRound,
    title: 'Caller details',
    description: 'Capture the caller, request location, and contact preferences.',
    fields: [
      {
        id: 'channel',
        label: 'Channel of contact',
        control: 'select',
        options: ['Toll-free call', 'WhatsApp', 'Email', 'Walk-in', 'Other'],
        placeholder: 'Select channel',
        required: true,
        span: 'all',
      },
      {
        id: 'contactNumber',
        label: 'Caller number',
        control: 'phone',
        // Required by the phone validator, which also produces this field's message.
        required: true,
        error: (api) => api.phoneMessage ?? '',
        onBlur: (api) => api.setPhoneTouched?.(true),
        sideEffects: (value, c) =>
          !c.form.registeredMobile || c.form.registeredMobile === c.form.contactNumber
            ? { registeredMobile: value.replace(/\D/g, '').slice(0, 10) }
            : {},
      },
      {
        id: 'callerName',
        label: 'Caller name',
        control: 'text',
        required: true,
        placeholder: 'John Doe',
      },
      {
        id: 'address',
        label: 'Exact address',
        control: 'textarea',
        span: 'all',
        required: (c) => isMarcomm(c) || (isFmegOrVerticals(c) && isRepair(c)),
        placeholder: 'Address with landmark (if needed)',
      },
      {
        id: 'pincode',
        label: 'Pincode',
        control: 'text',
        inputMode: 'numeric',
        sanitize: digitsOnly(6),
        required: (c) => isFmegOrVerticals(c) && isRepair(c),
        placeholder: '6-digit pincode',
      },
      {
        id: 'state',
        label: 'State',
        control: 'select',
        required: true,
        options: states,
        placeholder: 'Select state',
        sideEffects: () => ({ district: '', city: '', cityOther: '' }),
      },
      {
        id: 'city',
        label: 'City',
        control: 'select',
        required: true,
        options: (c) => getCities(c.form.state),
        placeholder: 'Select city',
        readOnly: (c) => !c.form.state,
        sideEffects: () => ({ district: '', cityOther: '' }),
      },
      {
        id: 'district',
        label: 'District',
        control: 'select',
        required: true,
        options: (c) => getDistricts(c.form.state, c.form.city),
        placeholder: 'Select district',
        readOnly: (c) => !c.form.city,
      },
      {
        id: 'callerType',
        label: 'Caller type',
        control: 'select',
        required: true,
        options: callerTypes,
        placeholder: 'Select caller type',
      },
      {
        id: 'firmName',
        label: (c) => (c.form.category === 'Marcomm' ? 'Dealer or shop name' : 'Business name'),
        control: 'text',
        required: (c) => isBusinessCaller(c.form.callerType) || isMarcomm(c),
      },
      {
        id: 'partyCode',
        label: 'Customer or dealer code',
        control: 'text',
        required: isCreditNote,
      },
      { id: 'emailId', label: 'Email', control: 'email', placeholder: 'customer@example.com' },
      {
        id: 'preferredContact',
        label: 'Preferred contact',
        control: 'select',
        options: ['Phone', 'WhatsApp', 'Email', 'SMS'],
        placeholder: 'Select contact method',
      },
      {
        id: 'language',
        label: 'Preferred language',
        control: 'select',
        options: ['Hindi', 'English', 'Other'],
        placeholder: 'Select language (optional)',
      },
      {
        id: 'notifyConsent',
        label: 'OK to send updates by WhatsApp or SMS',
        control: 'select',
        required: true,
        options: ['Yes', 'No'],
        placeholder: 'Select Yes or No',
      },
      {
        id: 'cityOther',
        label: 'City name',
        control: 'text',
        required: true,
        placeholder: 'Type the city or town',
        visible: (c) => c.form.city === OTHER_CITY,
      },
      { id: 'altContactNumber', label: 'Alternate number (optional)', control: 'phone' },
      {
        id: 'callerTypeOther',
        label: 'Specify caller type',
        control: 'text',
        required: true,
        placeholder: 'Describe caller type',
        visible: (c) => c.form.callerType === 'Other',
      },
    ],
    extras: [{ slot: 'contactHistory', before: 'altContactNumber' }],
  },
} satisfies Record<string, SectionDef>;

```
