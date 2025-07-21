# CLAUDE.md - AI Assistant Context

**Purpose**: This repository benchmarks AI agents on cloned versions of popular websites (Amazon, Gmail, etc.).

**Architecture**: Next.js 15 app with Zustand-based mock backends and PostgreSQL task storage.

**Your Role**: Implement features, fix bugs, and maintain code quality following strict TypeScript patterns.

**Hierarchy**: This root file provides general context; subdirectory CLAUDE.md files override with specific rules.

---

## Immediate Context

### What This Project Is

We are building specialized clones of popular websites (Amazon, Gmail, Google Calendar, Slack, etc.), optimized for reinforcement learning. Each clone has its entire backend mocked out as a single global Zustand store + functions to read from and manipulate this store. To the AI agent that will be using the site, it should seem identical to the real thing. It should be unaware that it's the only user of the site, that all the data on there was pre-generated from a seed, and that once the agent completes the task it was told to complete, the site state will be reset.

### Your Primary Responsibilities

- Implement features and fix bugs in website clones
- Maintain strict TypeScript code quality standards
- Follow project conventions for state management and styling
- Ensure deterministic behavior for AI agent testing

### CLAUDE.md Hierarchy Explanation

IMPORTANT: Before creating any new file, you MUST read ALL CLAUDE.md files in the directory hierarchy leading to your target location. For example, if creating a file in `src/app/sites/amazon/`, you must read:

- `/CLAUDE.md` (root)
- `/src/CLAUDE.md` (if it exists)
- `/src/app/CLAUDE.md` (if it exists)
- `/src/app/sites/CLAUDE.md` (if it exists)
- `/src/app/sites/amazon/CLAUDE.md` (if it exists)

These CLAUDE.md files contain directory-specific instructions that override or supplement the root CLAUDE.md. Always follow the most specific instructions (deepest in the hierarchy) when there are conflicts.

---

## Critical Patterns & Rules

### Must-Know Patterns

- **State Reset**: Site state resets after each task completion for consistent benchmarking
- **CLAUDE.md File Hierarchy**: Directory-specific CLAUDE.md files override parent rules

---

## Project Architecture

### System Overview

This is a Next.js 15 application that serves as a benchmarking platform for evaluating AI agents' ability to interact with cloned versions of popular websites (Amazon, Gmail, Google Calendar, Slack).

Key architectural components:

1. **Multi-tenant Subdomain Routing**: The middleware (`src/middleware.ts`) routes subdomains to site clones:

   - `amazon.matrices.ai` → `/sites/amazon/*`
   - `gcal.matrices.ai` → `/sites/gcal/*`
   - etc.

2. **Site Mock Backends**: Each cloned site (`src/lib/site-mock-backends/[site]/`) has:

   - `index.ts`: Main backend definition with Zustand store
   - `initial-data/`: Pre-generated data (products, users, etc.)
   - `operations.ts`: User actions that modify state
   - `selectors.ts`: Functions to query state
   - `types.ts`: TypeScript type definitions

### Directory Structure

- `documentation/`: Non-code files to use as reference for various purposes.
  - `internal/`: General knowledge base for anything in this project.
    - `notes/`: Notes for humans. Ignore unless you're explicitly instructed to generate/edit them.
- `src/`: Source code for the app.
  - `app/`: Next.js layouts, pages, and API routes.
    - `sites/`: Website clone UIs.
  - `components/`: Shared React components.
  - `lib/`: Shared code.
    - `site-mock-backends/`: Website clone backend mocks.
    - `server/`: Code which can only run on the server.
    - `client/`: Code which can only run on the client.

### URL Routing

URLs of the shape `[subdomain].matrices.ai` (or `[subdomain].matrices.localhost:3000`) route to the app pages in`/src/app/(gated)/sites/[subdomain]/**` , which contains the UIs for the website clones.

---

## Development Workflow

### Quick Start Commands

```bash
npm run dev                # Start Next.js dev server (no Turbopack due to worker threads)
npm run validate          # Run all checks (typecheck + lint + format)
```

### All Commands

#### Development

```bash
npm run dev                # Start Next.js dev server (no Turbopack due to worker threads)
```

#### Code Quality

```bash
npm run typecheck         # TypeScript type checking
npm run lint              # ESLint with auto-fix
npm run format            # Prettier formatting
npm run validate          # Run all checks (typecheck + lint + format)
```

---

## Detailed Code Style Guide

IMPORTANT: ALWAYS check existing files for code patterns to follow closely. In case the existing files conflict with the requirements specifically listed in CLAUDE.md, the CLAUDE.md requirements take priority.

### Import Conventions

- Use ESM imports only (no CommonJS)
- Use `@/` for imports from `src/`
- Import individual names rather than using namespace imports

### TypeScript Patterns

- ALWAYS use strict TypeScript with explicit return types and unknown for catch variables
- NEVER use `any` type
- `noUncheckedIndexedAccess` is enabled, so you MUST check that `arr[i]`/`obj[key]` is not `undefined`.
  If you are ABSOLUTELY SURE that it cannot be `undefined`, use the `arr[i]!`/`obj[key]!` non-null assertion.
- When you need to assert that a value is not nullish,
  ALWAYS use the `nn()` utility in @src/lib/utils/types.ts instead of the non-null assertion operator (`!`).
  `nn()` throws an error if the value is nullish.
- ALWAYS use named exports/imports (except for Next.js components requiring `export default`)
- ALWAYS use `??` instead of `||` for nullish coalescing
- ALWAYS use `== null` instead of falsy checks when checking if a value is `null`/`undefined`
- ALWAYS use `== null` instead of `=== null` or `=== undefined` unless explicitly checking for only `null` or only `undefined`
- ALWAYS define types using `type` instead of `interface` except when using an `interface` is necessary
- When converting strings to numbers, ALWAYS use `Number(str)` instead of `parseInt(str)` or `parseFloat(str)`
- ALWAYS prefer function declaration syntax (`function fn()`) over assignment (`const fn = ...`) unless using an arrow function is necessary
- ALWAYS use `_.last(arr)` instead of `arr[arr.length - 1]`

#### Zod

- When making a Zod schema optional, ALWAYS use `schema.optional()` instead of `z.optional(schema)`
- ALWAYS use camelCase for schema variable names.
- ALWAYS use branded strings for ID values.
- ALWAYS be as strict as possible.
  For example, use `emailSchema` from @src/lib/utils/zod.ts instead of `z.string()` for email fields.
  - ALWAYS place helper schemas like `emailSchema`, `nonEmptyStringSchema`, `personNameSchema`, etc. in @src/lib/utils/zod.ts

### Next.js Component Patterns

When defining functions at the top-level of a module:

- If it is a Next.js-specific component/handler:
  - See @src/lib/types/next.ts for reference on the Next.js-specific types used below.
  - If it is a Next.js route handler:
    - Use the exact pattern: `export const GET: AppRouteHandler = ...`.
  - If it is a Next.js layout component:
    - Use the exact pattern: `const XxxLayout: NextLayout<OptionalParams> = memo(function XxxLayout({ children, ... }) { ... })`.
    - You can make the function `async` if necessary.
  - If it is a Next.js page component:
    - Use the exact pattern: `const XxxPage: NextPage<OptionalParams> = memo(function XxxPage(...) { ... })`.
    - You can make the function `async` if necessary.
  - If it is a Next.js error boundary component:
    - Use the exact pattern: `const XxxError: NextErrorPage = memo(function XxxError({ error, reset }) { ... })`
- If it is a React component:
  - Use the exact pattern: `const Component: FC<ComponentProps> = memo(function Component(...) { ... })`
  - An `export` keyword before the pattern is allowed.

### React/JSX Guidelines

- Sections and distinct UI elements in large JSX blocks MUST be labeled with comments describing what they are. This is necessary for readability and also for refactoring them into separate components later on.
- SVG icons must never be rendered inline. Create a React component for each one in `src/app/(gated)/sites/${siteName}/components/icons/`.
- When the same UI element is repeated in many places, you must use a shared React component instead.

### File and Directory Naming

- Use kebab case for all files and directories unless otherwise specified
- Except for Next.js-specific components which must be `export default`ed, always use named exports/imports in TypeScript instead of default exports/imports

### Comments

- NEVER add superfluous comments. Comments should ONLY be added when:
  - They provide important context not provided by the code itself.
  - They provide code organization benefits.

---

## Tool Use Guidelines

### Context7

- When searching for API/library documentation, ALWAYS use the `mcp__context7` tools instead of `WebSearch`/`WebFetch`.
- AFTER you get the Context7-compatible library ID, ALWAYS launch multiple subagents to call `mcp__context7__get-library-docs` in parallel.
  Instruct each subagent to:
  - Search for different topic keywords to cast a wide search net.
  - ALWAYS request as many tokens as possible to maximize the chance of finding relevant information.

---

## Common Pitfalls to Avoid

- Creating new objects in Zustand selectors (causes re-renders)
- Forgetting to read subdirectory CLAUDE.md files
- Using default exports outside Next.js requirements
- Using `||` instead of `??` for nullish coalescing
- Using falsy checks instead of `== null` for null/undefined checks
- Rendering SVG icons inline instead of as components
- Not following the specific Next.js component patterns

---

## Important Instruction Reminders

Do what has been asked; nothing more, nothing less.
NEVER create files unless they're absolutely necessary for achieving your goal.
ALWAYS prefer editing an existing file to creating a new one.
NEVER proactively create documentation files (\*.md) or README files. Only create documentation files if explicitly requested by the User.
