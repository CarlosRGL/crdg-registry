# @crdg — shadcn registry

A shadcn registry in two parts:

- **App components**, from my own apps: empty and failed pages, a tab bar for phones, amounts, a
  spending chart. They work in any shadcn project (Radix, Base UI or UI SDK) and take its colors.
- **Loniar**, a complete theme with its Base UI components.

One Next.js site on Vercel serves the documentation and the registry items (`/r/{name}.json`).
Both parts need Tailwind v4.

```json
// components.json
"registries": { "@crdg": "https://crdg-registry.vercel.app/r/{name}.json" }
```

## App components

```bash
npx shadcn add @crdg/page-states @crdg/mobile-tab-bar @crdg/money @crdg/spending-dots @crdg/stable-label
```

| Item | What it gives |
|---|---|
| `page-states` | `EmptyState`, and `LoadError` with a retry button that shows it is working |
| `mobile-tab-bar` | Navigation at the bottom of the screen on phones, with a count on a tab |
| `money` | `Money`, plus functions that write, read and add up amounts in cents |
| `spending-dots` | The spending of a month in dots, each worth the same round amount |
| `stable-label` | A text that changes without moving what sits next to it |

The files go to `components/crdg/` and `lib/crdg/`, apart from your own. To update them, run the same
command with `--overwrite`: it only replaces the files of the registry.

Every text is a prop, and so are the language and the currency. Write yours once, in a component of
your app, and let the pages use that one:

```tsx
// components/money.tsx
import { Money as Base } from '@/components/crdg/money';
import { intlLocale } from '@/lib/i18n';

export function Money(props: { cents: number; positive?: boolean; plain?: boolean; className?: string }) {
    return <Base locale={intlLocale()} currency="EUR" {...props} />;
}
```

`money` and `spending-dots` add the colors they use to your CSS (`--negative`, `--positive`,
`--series-2`, `--series-other`) and keep yours if you already have them. Text colors reach 4.5:1 and
dots 3:1 on a card, in light and dark.

## Loniar

Loniar needs a shadcn project with a **Base UI** style (`base-*` in `components.json`, the
`shadcn init` default): its components depend on `@base-ui/react`.

```bash
npx shadcn add @crdg/loniar              # theme + all components
npx shadcn add @crdg/loniar-theme        # theme only
npx shadcn add @crdg/button @crdg/empty-state # one by one
npx shadcn add @crdg/use-inertia-toasts  # Inertia projects: Laravel flash → toasts
```

The first two commands replace the colors, type scale and font of your project. A component
installed on its own adds the variables it needs to your CSS and keeps the colors you have.

The CLI asks before replacing a component you already have. Add `--overwrite` to accept them all:
without it, a script or an agent stops at the first question with part of the files installed.

Call `useInertiaToasts()` once, next to the `<Toaster />`. Call `initializeTheme()`
(`@crdg/use-appearance`) when the app starts.

### What the theme changes in your project

- **Type scale.** `loniar-theme` redefines Tailwind's scale for the whole project: `text-sm` is
  13.5px (body), `text-base` 14.5px, plus `text-meta` (12.5px) and `text-2xs` (11px).
  Components from other registries render denser too. Text fields stay at 16px below `md` so
  iOS Safari does not zoom on focus.
- **Control heights.** `h-control-xs|sm|md|lg` (22 / 26 / 30 / 36px) size buttons, inputs and selects together.
- **Status colors.** `success`, `warning`, `info`, `destructive`, each with a `-soft` tint
  (8%) that keeps the status text at 4.5:1 or more on a card and on the page background.
  `destructive-foreground` is the text on a solid `bg-destructive`.
- **Field borders.** `--input` equals `--border` and sits below the WCAG 1.4.11 3:1 ratio on
  purpose (it darkens to `--border-strong` on hover). Raise it if your project must meet 1.4.11.
- **App tokens**, available to your screens: ink levels `fg-2|3|4`
  (`fg-4` is decorative only, 3.4:1), surfaces `surface-2|3`, `sunken`, `divider`, `primary-soft`,
  `primary-line`, elevations `shadow-card|pop|drag`, easings `ease-gr8r|spring|drawer`,
  `tone-*` and `chart-1..5`, layout `spacing-row|topbar`.

Components that use hooks or Base UI primitives ship with `"use client"`, so they work in
Next.js App Router server components.

## Developing the showcase

```bash
pnpm install
pnpm dev     # theme CSS + shadcn build + next dev
pnpm build   # theme CSS + shadcn build (→ public/r) + next build
pnpm test    # reading and writing amounts
```

- `registry/app/` holds the app components and their own `registry.json`; `registry.json` and
  `registry/crdg/` hold loniar. The showcase imports these files through aliases
  (`@/components/crdg/*` → `registry/app/*`, `@/components/ui/*` → `registry/crdg/ui/*`, same for
  `states/` and `hooks/`), so it shows exactly what is distributed.
- `app/theme.css` is generated from the `loniar-theme` item by `scripts/theme-css.mjs` (not committed).
- One example per item in `examples/{name}.tsx`, registered in `examples/index.tsx`; the
  "Code" tab shows that file, the "Source" tab shows the registry file.
- The public URL comes from `NEXT_PUBLIC_REGISTRY_URL` (default: `https://crdg-registry.vercel.app`),
  see `lib/config.ts`.

## Regenerating loniar from vernalis-rdv

```bash
python3 build-theme.py ~/Sites/vernalis-rdv/resources/css/app.css
python3 build-components.py ~/Sites/vernalis-rdv/resources/js
pnpm build
```

The registry differs from vernalis-rdv on purpose in a few places. `build-components.py` applies those
changes on each run (`portable` and `PATCHES`) and skips the components that import Inertia. Fix a
component there or in vernalis-rdv: the script rewrites `registry/crdg/`. It leaves `registry/app/`
alone, which is written by hand.

A new item needs an example (`examples/{name}.tsx` + `examples/index.tsx`) to get a preview;
without one, its page only shows the source.
