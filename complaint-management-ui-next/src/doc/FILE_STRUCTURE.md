# Repository File Structure and Purpose

This guide describes the files currently present in the workspace. The runnable application is in `complaint-management-ui/`; the workspace root also contains a design note and an image.

## Overview

```text
Query Management System/
├── FILE_STRUCTURE.md                         # This guide
├── chatbubble-DESIGN.md                      # UI design-system notes
├── WhatsApp Image 2026-11-06 at 18.44.43 (1).jpeg # Root-level visual reference image
└── complaint-management-ui/                  # Vite + React + TypeScript frontend
    ├── public/                               # Static files served as-is
    ├── src/                                  # Application source code
    │   ├── assets/                           # Imported image and template assets
    │   ├── components/
    │   │   ├── forms/                        # Request intake form and location data
    │   │   └── ui/                            # Reusable UI primitives
    │   └── lib/                              # Shared helpers
    └── configuration, package, and docs files
```

## Workspace root

| File | Purpose |
| --- | --- |
| `FILE_STRUCTURE.md` | This inventory. Update it when files or responsibilities change. |
| `chatbubble-DESIGN.md` | Design guidance for a friendly, rounded chat-oriented UI: palette, interaction sizing, and visual do's and don'ts. It is a design reference rather than executable code. |
| `WhatsApp Image 2026-11-06 at 18.44.43 (1).jpeg` | Image stored at the workspace root. It may serve as a visual reference; it is not imported by the current app source. |

## Application root: `complaint-management-ui/`

| File | Purpose |
| --- | --- |
| `package.json` | Names the private npm project, declares runtime and development dependencies, and defines `dev`, `build`, `lint`, and `preview` scripts. |
| `package-lock.json` | Locks the resolved npm dependency tree so installs are repeatable. |
| `index.html` | Vite's HTML entry document. It provides the root element and loads the React entry module. |
| `vite.config.ts` | Configures Vite with React and Tailwind CSS plugins, and maps `@` imports to `src/`. |
| `tsconfig.json` | TypeScript solution config that references the app and Node/Vite configs and defines the `@/*` source alias. |
| `tsconfig.app.json` | TypeScript options for browser application source under `src/`, including JSX and bundler resolution. |
| `tsconfig.node.json` | TypeScript options for Node-side configuration files such as `vite.config.ts`. |
| `eslint.config.js` | ESLint rules for TypeScript/TSX, React Hooks, and Vite React refresh; excludes generated `dist`. |
| `components.json` | shadcn/ui generator configuration: style, CSS entry point, icon library, and import aliases. |
| `.gitignore` | Excludes dependencies, build output, logs, local environment files, and common editor/OS files from Git. |
| `README.md` | Vite starter documentation. It currently describes the generic React + TypeScript template rather than the request-management product. |
| `request_management_system_blueprint.md` | Product and architecture plan for the Request Management System, including intended modules, data model, API, and a proposed future structure. It is planning documentation, not a description of all implemented features. |

## Static files: `public/`

These files are served directly by Vite and can be referenced by URL without importing them into TypeScript.

| File | Purpose |
| --- | --- |
| `public/favicon.svg` | Browser tab/site icon. |
| `public/icons.svg` | SVG icon artwork/sprite available to the app as a static asset. |

## Application source: `src/`

| File | Purpose |
| --- | --- |
| `src/main.tsx` | Browser entry point. Creates the React root, renders `App` inside `React.StrictMode`, and imports global CSS. |
| `src/App.tsx` | Main dashboard and application state. Defines demo requests, status columns, filtering/search, theme selection, metrics, request cards, and opens the intake form. Current dashboard data is in-memory demo data. |
| `src/index.css` | Global styles and Tailwind/shadcn imports. Defines light/dark theme CSS variables, Geist font setup, utility theme mappings, and base page styles. |
| `src/App.css` | Empty stylesheet currently; no app-specific CSS is defined here. |

### `src/components/forms/`

| File | Purpose |
| --- | --- |
| `src/components/forms/RequestForm.tsx` | Request intake form for service and complaint workflows. Holds form fields, conditional sections, Indian phone validation, location selection, category-based default routing, field validation, and submit/cancel callbacks. |
| `src/components/forms/indiaLocations.ts` | Local reference data and helpers for Indian states, districts, and a starter set of city/town choices. Exposes `states`, `getDistricts`, `getCities`, and the `OTHER_CITY` sentinel. The source notes that administrative lists can change. |

### `src/components/ui/`

These are small reusable controls used by the dashboard and intake form, following the project's shadcn/Radix-style component conventions.

| File | Purpose |
| --- | --- |
| `src/components/ui/button.tsx` | Reusable button component with supported visual variants and sizes. |
| `src/components/ui/input.tsx` | Styled reusable text input. |
| `src/components/ui/label.tsx` | Accessible form label component. |
| `src/components/ui/textarea.tsx` | Styled reusable multiline text input. |
| `src/components/ui/select.tsx` | Select/dropdown primitives, including trigger, content, options, and related parts. |
| `src/components/ui/card.tsx` | Card layout primitives used to group dashboard metrics, requests, and form content. |

### `src/lib/`

| File | Purpose |
| --- | --- |
| `src/lib/utils.ts` | Re-exports the `cn` class-name utility for composing conditional CSS class names. |

### `src/assets/`

| File | Purpose |
| --- | --- |
| `src/assets/hero.png` | Raster hero/illustration asset available for use in the app. |
| `src/assets/react.svg` | React logo included by the starter template; not required by the request workflow itself. |
| `src/assets/vite.svg` | Vite logo included by the starter template; not required by the request workflow itself. |

## Runtime and generated files

`node_modules/` contains installed dependencies and is excluded by `.gitignore`; it is not part of the source inventory above. `dist/` is generated by the production build and is also ignored. These folders may appear locally after installing packages or building the app.

The current codebase is a frontend prototype: the dashboard uses sample data and local component state. The blueprint describes a possible server/database architecture, but this inventory does not show API routes or database schema files in the current repository.
