# @crdg — shadcn registry

Parts of my own apps, shared as a shadcn registry:

- **Page templates**: an app shell, a dashboard, a list of transactions, settings, a sign-in page.
- **App components**, which the templates use: empty and failed pages, a tab bar for phones, a modal,
  form fields, amounts, a spending chart.
- **Two themes**, Tramontane and Loniar, in light and dark.
- **Loniar components**: Base UI components drawn for dense admin screens.

The templates and the app components work in any shadcn project (Radix, Base UI or UI SDK) and take
its colors. The Loniar components need Base UI. All of it needs Tailwind v4.

[ui.carlosrgl.com](https://ui.carlosrgl.com) serves the documentation, a live preview of each template
and the registry items (`/r/{name}.json`). It is one Next.js site on Vercel. My other projects are on
[carlosrgl.com](https://www.carlosrgl.com).

```json
// components.json
"registries": { "@crdg": "https://ui.carlosrgl.com/r/{name}.json" }
```

## Page templates

```bash
npx shadcn add @crdg/app-shell @crdg/dashboard
```

| Item | What it gives |
|---|---|
| `app-shell` | A sidebar with the page as a sheet next to it, and a tab bar on phones |
| `dashboard` | A month of spending: total, tasks, budgets, next payments |
| `transactions` | A long list by day, with a search, filters and categories, and the form that adds one |
| `settings` | Groups of settings, a save bar that comes when something changed, an account deletion |
| `sign-in` | An email address and a password, with the reason when they are refused |

The files go to `components/templates/`, and the pieces they share to `components/crdg/`. A template
is a starting point. Rename its fields, write its texts in your language, drop the parts you do not
need. Once you have changed one, do not run its command again with `--overwrite`: your version would
be replaced.

A page takes its data and its functions as props. Without data it shows its loading state, with
`error` a retry button, with an empty list what to do first:

```tsx
<Transactions
    transactions={transactions} // the most recent first, nothing while they load
    error={hasFailed}
    categories={categories}
    today="2026-12-30"
    onSort={saveCategory}
    onAdd={openForm}
    onRetry={reload}
/>
```

The columns follow the width of the page (container queries), so a template fits next to any sidebar.

## App components

```bash
npx shadcn add @crdg/page-states @crdg/money
```

| Item | What it gives |
|---|---|
| `page-states` | `EmptyState`, and `LoadError` with a retry button that shows it is working |
| `mobile-tab-bar` | Navigation at the bottom of the screen on phones, with a count on a tab |
| `modal` | A window on a computer, a sheet on a phone, made with the browser's own `dialog` |
| `form-field` | A field with its label, hint and error, and a native select drawn like your inputs |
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

Some items add the colors they use to your CSS (`--negative`, `--positive`, `--warning`,
`--series-2`, `--series-other`) and keep yours if you already have them. Text colors reach 4.5:1 and
dots 3:1 on a card, in light and dark.

## Tramontane

```bash
npx shadcn add @crdg/tramontane
```

A white page on a pale ground, cool greys, one cobalt accent, and the Geist font. It replaces the
colors, corners, shadows and font of your project, and leaves Tailwind's type scale alone. The app
components and the templates were drawn with it.

- **Control heights.** `h-control-xs|sm|md|lg` (24 / 28 / 32 / 40px at the default text size).
- **Status colors.** `success`, `warning`, `info` and `destructive`, each with a `-soft` tint.
- **Contrast.** Text reaches 4.5:1. A field border has 1.4:1 on white, below the 3:1 of WCAG 1.4.11,
  as in shadcn's own themes. For people who ask their system for more contrast, borders go above 3:1
  and secondary text above 7:1.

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

- `registry/app/` holds the app components, the templates, Tramontane and their own `registry.json`;
  `registry.json` and `registry/crdg/` hold Loniar. The showcase imports these files through aliases
  (`@/components/crdg/*` → `registry/app/*`, `@/components/ui/*` → `registry/crdg/ui/*`, same for
  `templates/`, `states/` and `hooks/`), so it shows exactly what is distributed.
- `app/theme.css` is generated from the two themes by `scripts/theme-css.mjs` (not committed).
  Tramontane is the default of the site, Loniar applies under `data-theme="loniar"`.
- One example per item in `examples/{name}.tsx`, registered in `examples/index.tsx`; the
  "Code" tab shows that file, the "Source" tab shows the registry file.
- A template is shown in a window of its own: `app/preview/` with the data of a made-up household
  (`components/preview/`). A new one needs its page in `components/preview/pages.tsx`.
- The mark is drawn in `app/icon.svg` and repeated in `components/docs/logo.tsx` for the header. If it
  changes, redraw `app/icon.png` (96px), `app/apple-icon.png` (180px, no round corners, iOS cuts them)
  and `app/favicon.ico` (16, 32 and 48px).
- The public URL comes from `NEXT_PUBLIC_REGISTRY_URL` (default: `https://ui.carlosrgl.com`), see
  `lib/config.ts`. The first address, `crdg-registry.vercel.app`, still answers.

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

A new component needs an example (`examples/{name}.tsx` + `examples/index.tsx`) to get a preview;
without one, its page only shows the source.

## License

[MIT](LICENSE). The Loniar components are adapted from [shadcn/ui](https://github.com/shadcn-ui/ui),
also under MIT.
