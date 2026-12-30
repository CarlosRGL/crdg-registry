import Link from 'next/link';
import { Command } from '@/components/docs/code-block';
import { HomeActions } from '@/components/docs/home-actions';
import { TemplatePreview } from '@/components/docs/template-preview';
import { ThemeSample } from '@/components/docs/theme-sample';
import { AUTHOR_URL } from '@/lib/config';
import { categories, items, themes, titleOf } from '@/lib/registry';

const itemsOf = (slug: string) => categories.find((category) => category.slug === slug)!.items;

function ItemList({ slug }: { slug: string }) {
    return (
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {itemsOf(slug).map((item) => (
                <li key={item.name} className="space-y-1">
                    <Link
                        href={`/docs/${item.name}`}
                        className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                        {titleOf(item)}
                    </Link>
                    <p className="text-fg-2 text-pretty">{item.description}</p>
                </li>
            ))}
        </ul>
    );
}

function Part({ title, about, children }: { title: string; about: React.ReactNode; children: React.ReactNode }) {
    return (
        <section className="space-y-5">
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="max-w-[60ch] text-fg-2 text-pretty">{about}</p>
            </div>
            {children}
        </section>
    );
}

export default function HomePage() {
    return (
        <div className="mx-auto max-w-5xl space-y-14">
            <header className="space-y-4">
                <h1 className="text-3xl font-semibold tracking-tight text-balance">
                    Page templates, app components and two themes
                </h1>
                <p className="max-w-[60ch] text-base text-fg-2 text-pretty">
                    Made for my own apps, installed with the shadcn CLI. The templates and the components keep the
                    colors of your project. The themes bring theirs. My other projects are on{' '}
                    <a
                        href={AUTHOR_URL}
                        className="rounded-sm text-primary underline underline-offset-4 outline-ring focus-visible:outline-2"
                    >
                        carlosrgl.com
                    </a>
                    .
                </p>
                <HomeActions />
            </header>

            <TemplatePreview name="app-shell" title="the app shell and the dashboard" />

            <Part
                title="Templates"
                about="Whole pages to start from, for Radix, Base&nbsp;UI and UI&nbsp;SDK projects. Each one has its loading, empty and error states, and fits a phone."
            >
                <ItemList slug="templates" />
            </Part>

            <Part
                title="App components"
                about="The templates are made of these. Every text is a prop, so they speak the language of your app."
            >
                <ItemList slug="app" />
            </Part>

            <Part
                title="Themes"
                about="Colors, text sizes, corners and shadows, in light and dark. Choose one at the top of this page to see the whole site in it."
            >
                <ul className="grid gap-8 md:grid-cols-2">
                    {themes.map((item) => (
                        <li key={item.name} className="min-w-0 space-y-3">
                            <ThemeSample theme={item.name.replace('-theme', '')} />
                            <div className="space-y-1">
                                <Link
                                    href={`/docs/${item.name}`}
                                    className="font-medium text-primary underline-offset-4 hover:underline"
                                >
                                    {titleOf(item)}
                                </Link>
                                <p className="text-fg-2 text-pretty">{item.description}</p>
                            </div>
                            <Command value={`npx shadcn add @crdg/${item.name}`} />
                        </li>
                    ))}
                </ul>
            </Part>

            <Part
                title="Loniar components"
                about={
                    <>
                        {items.filter((item) => item.type === 'registry:ui').length} Base UI components drawn for dense
                        admin screens. Install them one by one, or all at once with the theme:
                    </>
                }
            >
                <Command value="npx shadcn add @crdg/loniar" />
            </Part>
        </div>
    );
}
