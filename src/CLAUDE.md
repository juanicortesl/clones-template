# App Requirements

## Styling (CSS) Requirements

- CSS Framework: Tailwind CSS v4
- Responsive Design: Use Tailwind's responsive prefixes (sm, md, lg, xl, 2xl)
- To implement spacing between items, always use `gap-` in combination with `flex` instead of `space-` unless the element cannot be `flex`.
- The `cn()` utility in @lib/utils/index.ts is an alias for the `tailwind-merge` library. Use it as much as possible in situations including but not limited to:
  - Applying classes conditionally
  - Overriding Tailwind classes (for example, when providing a `className` prop to a component which already has its own `className` baked in)

---

## Website Clone Requirements

- The `createSyncedMockBackendStore()` helper adds a `status` field to the store. `app/(gated)/sites/${subdomain}/layout.tsx` should check this status and render a loading/error screen if necessary.

- For the sake of determinism, get the current time and timezone using `mockNow()` and `mockTimezone()` from @lib/site-utils/time.ts
  All date/time stuff should be done using Luxon, and btw, `Settings.defaultZone` is already set to `mockTimezone()`.
  - IMPORTANT: Instead of `luxon.DateTime.now()`, ALWAYS use `mockNow()` instead.
  - IMPORTANT: Instead of `new Date()`, ALWAYS use `mockNowDate()` instead.
  - IMPORTANT: Instead of `Date.now()`, ALWAYS use `mockNowMillis()` instead.

- Internal links to other pages should NOT include `/sites/${subdomain}`. The custom middleware is configured to render pages in `app/(gated)/sites/${subdomain}` on the subdomain starting at the root path.
  - For example, to link to the page in `app/(gated)/sites/amazon/cart/page.tsx`, simply use `href="/cart"`.
  - The same applies to programmatic navigation via `router.push()`.
