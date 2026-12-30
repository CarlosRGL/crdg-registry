import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';
import { Command } from '@/components/docs/code-block';
import { HomeActions } from '@/components/docs/home-actions';
import { ThemeShowcase } from '@/components/docs/theme-showcase';
import { categories, titleOf } from '@/lib/registry';

const [app, , ...loniar] = categories;

const contents = new Intl.ListFormat('en-GB').format(
    loniar.map((category) => `${category.items.length} ${category.label.toLowerCase()}`),
);

export default function HomePage() {
    return (
        <div className="mx-auto max-w-4xl space-y-12">
            <header className="space-y-4">
                <p className="text-xs font-medium text-muted-foreground">@crdg shadcn registry</p>
                <h1 className="text-3xl font-semibold tracking-tight text-balance">App components and the loniar theme</h1>
                <p className="max-w-2xl text-base text-fg-2 text-pretty">
                    Two parts, both installed with the shadcn CLI. The app components come from my own apps and take the
                    colors of your project. Loniar is a complete theme with its Base UI components.
                </p>
                <HomeActions />
            </header>

            <section className="space-y-5">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold">App components</h2>
                    <p className="max-w-2xl text-fg-2 text-pretty">
                        For Radix, Base UI and UI SDK projects. Every text is a prop, so nothing stays in English in an app
                        that speaks another language.
                    </p>
                </div>
                <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                    {app.items.map((item) => (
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
            </section>

            <section className="space-y-4">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold">The loniar theme</h2>
                    <p className="max-w-2xl text-fg-2 text-pretty">
                        Cool blue-grey neutrals, a single indigo accent, a dense type scale and cool shadows, in light and
                        dark mode. {contents}, to install all at once or one by one.
                    </p>
                </div>
                <Command value="npx shadcn add @crdg/loniar" />
            </section>

            <ThemeShowcase />
            <p className="flex items-center gap-1 text-muted-foreground">
                <ArrowRightIcon className="size-4" /> The sidebar pages show each component exactly as it is
                distributed.
            </p>
        </div>
    );
}
