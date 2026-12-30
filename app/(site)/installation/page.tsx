import type { Metadata } from 'next';
import Link from 'next/link';
import { CodeBlock, Command } from '@/components/docs/code-block';
import { REGISTRY_URL } from '@/lib/config';

export const metadata: Metadata = { title: 'Installation' };

const LINK = 'rounded-sm text-primary underline underline-offset-4 outline-ring focus-visible:outline-2';

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
    return (
        <section className="relative space-y-3 border-l pb-2 pl-6 [&>p]:max-w-[60ch] [&>p]:text-pretty [&>p]:text-fg-2 [&>ul]:max-w-[60ch]">
            <span
                aria-hidden
                className="absolute top-0 -left-3 flex size-6 items-center justify-center rounded-full border bg-card text-xs font-medium"
            >
                {n}
            </span>
            <h2 className="text-lg leading-6 font-semibold">
                <span className="sr-only">Step {n}: </span>
                {title}
            </h2>
            {children}
        </section>
    );
}

export default function InstallationPage() {
    const componentsJson = JSON.stringify(
        { style: 'base-nova', tailwind: { css: 'app/globals.css' }, registries: { '@crdg': REGISTRY_URL } },
        null,
        2,
    );

    return (
        <article className="mx-auto max-w-3xl space-y-10">
            <header className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight">Installation</h1>
                <p className="max-w-[60ch] text-base text-pretty text-fg-2">
                    The registry works with any shadcn project: Next.js, Vite, Laravel with Inertia…
                </p>
            </header>

            <Step n={1} title="Check your project">
                <ul className="list-disc space-y-1 pl-5 text-fg-2">
                    <li>
                        <strong className="text-foreground">Tailwind CSS v4</strong>, without a <code>tailwind.config.js</code>.
                    </li>
                    <li>
                        <strong className="text-foreground">shadcn.</strong> The templates and the app components work with
                        Radix, Base&nbsp;UI and UI&nbsp;SDK.
                    </li>
                    <li>
                        For the Loniar components, a <strong className="text-foreground">Base UI</strong> style:{' '}
                        <code>&quot;style&quot;: &quot;base-*&quot;</code> in <code>components.json</code>, which{' '}
                        <code>shadcn init</code> writes by default.
                    </li>
                </ul>
                <Command value="npx shadcn@latest init" />
            </Step>

            <Step n={2} title="Add the registry">
                <p>
                    Add <code>@crdg</code> to the registries in <code>components.json</code>:
                </p>
                <CodeBlock code={componentsJson} lang="json" title="components.json (excerpt)" />
            </Step>

            <Step n={3} title="Install a template">
                <p>
                    A whole page to start from. <Link href="/docs/dashboard" className={LINK}>Look at them</Link>, then take the
                    ones you need:
                </p>
                <Command value="npx shadcn add @crdg/app-shell @crdg/dashboard" />
                <p>
                    They go to <code>components/templates</code>, with the pieces they share in <code>components/crdg</code>.
                    The files are yours: rename the fields, write the texts in your language, drop the parts you do not need.
                    The language of the dates and the currency are at the top of each file.
                </p>
                <p>
                    Once you have changed a template, do not run its command again with <code>--overwrite</code>: your version
                    would be replaced.
                </p>
            </Step>

            <Step n={4} title="Or a few components">
                <Command value="npx shadcn add @crdg/page-states @crdg/money" />
                <p>
                    They go to <code>components/crdg</code> and <code>lib/crdg</code>, apart from your own files, and keep the
                    colors you have. Every text is a prop. Write yours once, in a component of your app:
                </p>
                <CodeBlock
                    title="components/load-error.tsx"
                    code={`import { LoadError as Base } from '@/components/crdg/load-error';
import { t } from '@/lib/i18n';

type Props = { title: string; onRetry: () => Promise<unknown> };

export function LoadError(props: Props) {
    return (
        <Base
            description={t('Check your connection, then try again.')}
            retryLabel={t('Try again')}
            {...props}
        />
    );
}`}
                />
                <p>
                    To update them later, run the same command with <code>--overwrite</code>: it only replaces the files of
                    the registry.
                </p>
            </Step>

            <Step n={5} title="Choose a theme, or keep yours">
                <p>
                    <Link href="/docs/tramontane" className={LINK}>Tramontane</Link> is the theme of this site.{' '}
                    <Link href="/docs/loniar-theme" className={LINK}>Loniar</Link> is denser, with smaller text. Each one
                    replaces the colors, corners, shadows and font of your project:
                </p>
                <Command value="npx shadcn add @crdg/tramontane" />
                <Command value="npx shadcn add @crdg/loniar-theme" />
            </Step>

            <Step n={6} title="Install the Loniar components">
                <p>All of them with their theme, or one by one. A component on its own keeps the colors you have:</p>
                <Command value="npx shadcn add @crdg/loniar" />
                <Command value="npx shadcn add @crdg/button @crdg/empty-state" />
                <p>
                    The CLI asks before replacing a component you already have. Add <code>--overwrite</code> to accept them
                    all, for example in a script.
                </p>
                <p>
                    <code>initializeTheme()</code> (<code>@crdg/use-appearance</code>) runs when the app starts. In an Inertia
                    project, <code>useInertiaToasts()</code> (<code>@crdg/use-inertia-toasts</code>) runs once, next to the{' '}
                    <code>&lt;Toaster /&gt;</code>, and Laravel flash messages become toasts:
                </p>
                <CodeBlock
                    title="app.tsx"
                    code={`import { Toaster } from '@/components/ui/sonner';
import { initializeTheme } from '@/hooks/use-appearance';
import { useInertiaToasts } from '@/hooks/use-inertia-toasts';

initializeTheme();

function Shell({ children }: { children: React.ReactNode }) {
    useInertiaToasts();

    return (
        <>
            {children}
            <Toaster />
        </>
    );
}`}
                />
            </Step>

            <Step n={7} title="Or install from an address">
                <p>Every item is a public JSON file, readable without any configuration:</p>
                <Command value={`npx shadcn add ${REGISTRY_URL.replace('{name}', 'button')}`} />
            </Step>
        </article>
    );
}
