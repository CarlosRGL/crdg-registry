'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AUTHOR_URL, REPOSITORY_URL } from '@/lib/config';
import { MobileNav } from './mobile-nav';
import { ThemePicker } from './theme-picker';
import { ThemeToggle } from './theme-toggle';

/** A finger needs 44 px, whatever the size drawn. */
const TOUCH = 'relative pointer-coarse:after:absolute pointer-coarse:after:-inset-x-0.5 pointer-coarse:after:-inset-y-2';

export function SiteHeader() {
    return (
        <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
            {/* With a large text size, the tools go under the name. */}
            <div className="mx-auto flex min-h-topbar max-w-screen-2xl flex-wrap items-center gap-2 px-4">
                <MobileNav />
                <Link
                    href="/"
                    className={`${TOUCH} flex items-center gap-2 rounded-md font-semibold outline-offset-4 outline-ring focus-visible:outline-2`}
                >
                    <span className="flex size-6 items-center justify-center rounded-md bg-primary text-xs text-primary-foreground">
                        cr
                    </span>
                    @crdg
                    <span className="hidden font-normal text-muted-foreground lg:inline">shadcn registry</span>
                </Link>
                <div className="ml-auto flex flex-wrap items-center gap-1">
                    <Button variant="ghost" size="sm" className={`${TOUCH} max-sm:hidden`} nativeButton={false} render={<Link href="/installation" />}>
                        Installation
                    </Button>
                    <Button variant="ghost" size="sm" className={`${TOUCH} max-sm:hidden`} nativeButton={false} render={<Link href="/docs/dashboard" />}>
                        Templates
                    </Button>
                    <Button variant="ghost" size="sm" className={`${TOUCH} max-md:hidden`} nativeButton={false} render={<Link href="/docs/page-states" />}>
                        Components
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className={`${TOUCH} max-sm:hidden`}
                        nativeButton={false}
                        render={<a href={REPOSITORY_URL} target="_blank" rel="noreferrer" />}
                    >
                        GitHub<span className="sr-only"> (in a new tab)</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className={`${TOUCH} max-md:hidden`}
                        nativeButton={false}
                        render={<a href={AUTHOR_URL} target="_blank" rel="noopener" />}
                    >
                        carlosrgl.com<span className="sr-only"> (in a new tab)</span>
                    </Button>
                    <ThemePicker />
                    <ThemeToggle />
                </div>
            </div>
        </header>
    );
}
