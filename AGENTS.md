# Frontend AGENTS.md

Stack: **Vite + React 19 + TypeScript + TanStack Query + Tailwind CSS + Hono RPC Client**.

## Feature-Based Structure

- Organize domain UI under `src/features/<feature>/`:
  ```text
  src/features/<feature>/
  ├── api/          # TanStack Query hooks & Hono RPC calls
  ├── components/   # Feature-specific UI components
  ├── hooks/        # Feature-specific state/logic hooks
  └── index.ts      # Public barrel export
  ```
- Current features: `auth`, `profile`, `dashboard`, `scanner`, `transactions`, `archive`.
- **Cross-feature imports are allowed ONLY via `src/features/<feature>/index.ts`.** Never import internal files of another feature.

## API Client & Data Fetching

- Perform ALL API calls through the typed Hono RPC client in `src/lib/api-client.ts` wrapped in **TanStack Query** (`src/lib/query-client.ts`).
- Do not write raw `fetch` calls bypassing `api-client.ts` (except standard browser `EventSource` for SSE streams when typed via shared contracts).
- Support optimistic UI updates for manual transaction add/edit flows.

## Strict Backend Boundary

- **NEVER** import runtime server code, services, or Drizzle schemas from `backend/`.
- Allowed cross-package imports:
  - Type-only `import type { AppType }` from `@fopilot/backend` (for Hono RPC client typing).
  - Schemas, constants, and integer money formatters from `@fopilot/shared`.

## Shared Components & Pages

- `src/components/ui/` — pure, reusable UI primitives (buttons, inputs, modals, skeletons, empty states) with zero domain logic.
- `src/components/layout/` — application shells, navigation, responsive mobile wrappers.
- `src/pages/` — thin route compositions assembling layout + feature exports.
