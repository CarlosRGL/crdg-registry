import type { Metadata } from 'next';
import { CodeBlock, Command } from '@/components/docs/code-block';
import { REGISTRY_URL } from '@/lib/config';

export const metadata: Metadata = { title: 'Installation' };

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
    return (
        <section className="relative space-y-3 border-l pb-2 pl-6">
            <span className="absolute -left-3 top-0 flex size-6 items-center justify-center rounded-full border bg-card text-xs font-medium">
                {n}
            </span>
            <h2 className="text-lg leading-6 font-semibold">{title}</h2>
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
                <p className="text-base text-fg-2">
                    The registry works with any shadcn project: Next.js, Vite, Laravel + Inertia…
                </p>
            </header>

            <Step n={1} title="Requirements">
                <ul className="list-disc space-y-1 pl-5 text-fg-2">
                    <li>
                        <strong className="text-foreground">Tailwind CSS v4</strong> (no <code>tailwind.config.js</code>).
                    </li>
                    <li>
                        <strong className="text-foreground">A shadcn project.</strong> The app components work with any
                        style.
                    </li>
                    <li>
                        For loniar, a <strong className="text-foreground">Base UI</strong> style: <code>&quot;style&quot;: &quot;base-*&quot;</code>{' '}
                        in <code>components.json</code> (the <code>shadcn init</code> default). Its components depend on{' '}
                        <code>@base-ui/react</code>, not Radix.
                    </li>
                </ul>
                <Command value="npx shadcn@latest init" />
            </Step>

            <Step n={2} title="Add the registry">
                <p className="text-fg-2">
                    Add <code>@crdg</code> to the registries in <code>components.json</code>:
                </p>
                <CodeBlock code={componentsJson} lang="json" title="components.json (excerpt)" />
            </Step>

            <Step n={3} title="Install the app components">
                <p className="text-fg-2">Take the ones you need:</p>
                <Command value="npx shadcn add @crdg/page-states @crdg/money" />
                <p className="text-fg-2">
                    They go to <code>components/crdg</code> and <code>lib/crdg</code>, apart from your own files, and keep
                    the colors you have. Every text is a prop. Write yours once, in a component of your app:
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
                <p className="text-fg-2">
                    To update them later, run the same command with <code>--overwrite</code>: it only replaces the files of
                    the registry.
                </p>
            </Step>

            <Step n={4} title="Or install loniar">
                <p className="text-fg-2">
                    Theme and components in one command. It replaces the colors, type scale and font of your project:
                </p>
                <Command value="npx shadcn add @crdg/loniar" />
                <p className="text-fg-2">
                    The CLI asks before replacing a component you already have. Add <code>--overwrite</code> to accept them
                    all, for example in a script.
                </p>
                <p className="text-fg-2">
                    Or one by one. A component adds the variables it needs to your CSS and keeps the colors you have:
                </p>
                <Command value="npx shadcn add @crdg/button @crdg/empty-state" />
                <p className="text-fg-2">Add the theme whenever you want the full loniar look:</p>
                <Command value="npx shadcn add @crdg/loniar-theme" />
                <p className="text-fg-2">Inertia projects: Laravel flash messages become toasts.</p>
                <Command value="npx shadcn add @crdg/use-inertia-toasts" />
            </Step>

            <Step n={5} title="Wire up the loniar theme and toasts">
                <p className="text-fg-2">
                    <code>initializeTheme()</code> (<code>@crdg/use-appearance</code>) runs when the app starts;{' '}
                    <code>useInertiaToasts()</code> runs once, next to the <code>&lt;Toaster /&gt;</code>.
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

            <Step n={6} title="Direct access">
                <p className="text-fg-2">
                    Every item is a public JSON file, readable without any configuration:
                </p>
                <Command value={`npx shadcn add ${REGISTRY_URL.replace('{name}', 'button')}`} />
            </Step>
        </article>
    );
}
