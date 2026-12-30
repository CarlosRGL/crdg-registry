import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { CodeBlock, Command } from '@/components/docs/code-block';
import { ItemTabs } from '@/components/docs/item-tabs';
import { TemplatePreview } from '@/components/docs/template-preview';
import { ThemeShowcase } from '@/components/docs/theme-showcase';
import { categoryOf, getItem, items, templates, themes, titleOf, type RegistryItem } from '@/lib/registry';
import { readExample, readSource } from '@/lib/source';
import { cn } from '@/lib/utils';

export const dynamicParams = false;

/** The states of a page that its preview can show. */
const STATES: Record<string, string[]> = {
    dashboard: ['empty', 'loading', 'error'],
    transactions: ['empty', 'loading', 'error'],
    settings: ['loading', 'error'],
};

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
    return items.map((item) => ({ name: item.name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const item = getItem((await params).name);

    return item ? { title: titleOf(item), description: item.description } : {};
}

function DependencyLink({ name }: { name: string }) {
    if (name.startsWith('@crdg/')) {
        const target = name.slice('@crdg/'.length);

        return (
            <Link href={`/docs/${target}`} className="rounded-sm text-primary underline underline-offset-4 outline-ring focus-visible:outline-2">
                {name}
            </Link>
        );
    }

    return <span>{name}</span>;
}

function Dependencies({ item }: { item: RegistryItem }) {
    const npm = item.dependencies ?? [];
    const registry = item.registryDependencies ?? [];

    if (npm.length === 0 && registry.length === 0) {
        return <p className="text-muted-foreground">No dependencies.</p>;
    }

    return (
        <dl className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
                <dt className="text-xs font-medium text-muted-foreground">npm packages</dt>
                <dd className="flex flex-wrap gap-1.5 font-mono text-xs">
                    {npm.length ? npm.map((dep) => <span key={dep} className="rounded-md border bg-surface-2 px-1.5 py-0.5">{dep}</span>) : 'None'}
                </dd>
            </div>
            <div className="space-y-1.5">
                <dt className="text-xs font-medium text-muted-foreground">Registry dependencies</dt>
                <dd className="flex flex-wrap gap-1.5 font-mono text-xs">
                    {registry.length
                        ? registry.map((dep) => (
                              <span key={dep} className="rounded-md border bg-surface-2 px-1.5 py-0.5">
                                  <DependencyLink name={dep} />
                              </span>
                          ))
                        : 'None'}
                </dd>
            </div>
        </dl>
    );
}

/** `docs` is written in Markdown for the CLI. The only markup used is `code`. */
function Docs({ text }: { text: string }) {
    return (
        <p className="max-w-[60ch] text-pretty text-fg-2">
            {text.split('`').map((part, index) =>
                index % 2 === 1 ? (
                    <code key={index} className="font-mono text-xs [overflow-wrap:anywhere] text-foreground">
                        {part}
                    </code>
                ) : (
                    part
                ),
            )}
        </p>
    );
}

export default async function ItemPage({ params }: Props) {
    const item = getItem((await params).name);

    if (!item) {
        notFound();
    }

    const files = (item.files ?? []).map((file) => ({
        path: file.target?.replace('@', '') ?? file.path.replace('registry/crdg/', ''),
        installed: Boolean(file.target),
        source: readSource(file.path) ?? '',
    }));
    const targets = files.filter((file) => file.installed);
    const example = readExample(item.name);

    return (
        <article className={cn('mx-auto space-y-10', templates.includes(item) ? 'max-w-5xl' : 'max-w-4xl')}>
            <header className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">{categoryOf(item).label}</p>
                <h1 className="text-2xl font-semibold tracking-tight">{titleOf(item)}</h1>
                {item.description && <p className="max-w-[60ch] text-base text-pretty text-fg-2">{item.description}</p>}
            </header>

            <section className="space-y-3">
                <h2 className="text-lg font-semibold">Installation</h2>
                <Command value={`npx shadcn add @crdg/${item.name}`} />
                {targets.length > 0 && (
                    <p className="text-muted-foreground">
                        Installed to{' '}
                        {targets.map((file, index) => (
                            <Fragment key={file.path}>
                                {index > 0 && ' and '}
                                <code className="font-mono text-xs [overflow-wrap:anywhere]">{file.path}</code>
                            </Fragment>
                        ))}
                        .
                    </p>
                )}
                {item.docs && <Docs text={item.docs} />}
            </section>

            {themes.includes(item) && <ThemeShowcase item={item} />}

            {files.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-lg font-semibold">{example ? 'Example' : 'Code'}</h2>
                    <ItemTabs
                        name={item.name}
                        preview={
                            templates.includes(item) ? (
                                <TemplatePreview name={item.name} title={titleOf(item)} states={STATES[item.name]} />
                            ) : undefined
                        }
                        code={example ? <CodeBlock code={example} title={`examples/${item.name}.tsx`} /> : undefined}
                        source={
                            <div className="space-y-3">
                                {files.map((file) => (
                                    <CodeBlock key={file.path} code={file.source} title={file.path} />
                                ))}
                            </div>
                        }
                    />
                </section>
            )}

            {item.name === 'loniar' && (
                <section className="space-y-3">
                    <h2 className="text-lg font-semibold">Contents</h2>
                    <p className="text-fg-2">
                        Installs the theme and {(item.registryDependencies?.length ?? 1) - 1} items in one command.
                    </p>
                </section>
            )}

            <section className="space-y-3">
                <h2 className="text-lg font-semibold">Dependencies</h2>
                <Dependencies item={item} />
            </section>
        </article>
    );
}
