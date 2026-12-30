'use client';

import { MenuIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { ElementType, ReactNode } from 'react';
import { MobileTab, MobileTabBar } from '@/components/crdg/mobile-tab-bar';
import { Modal } from '@/components/crdg/modal';
import { cn } from '@/lib/utils';

export type ShellPage = {
    label: string;
    href: string;
    icon: LucideIcon;
    /** The page on screen, its sub-pages included. */
    active?: boolean;
    /** A count that asks for something. Nothing at 0. */
    badge?: number;
    /** What the count is, for screen readers: "3 transactions to sort". */
    badgeLabel?: string;
};

function PageLinks({
    pages,
    link: Link,
    onOpen,
}: {
    pages: ShellPage[];
    link: ElementType;
    onOpen?: () => void;
}) {
    return (
        <nav aria-label="Main">
            <ul className="flex flex-col gap-0.5">
                {pages.map(
                    ({
                        label,
                        href,
                        icon: Icon,
                        active,
                        badge = 0,
                        badgeLabel,
                    }) => (
                        <li key={href}>
                            <Link
                                href={href}
                                onClick={onOpen}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'flex min-h-11 touch-manipulation items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-current transition-colors [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 active:bg-sidebar-accent md:min-h-9',
                                    // The open page is made of the same paper as the sheet next to it.
                                    active
                                        ? 'bg-background font-medium text-foreground shadow-xs ring-1 ring-border forced-colors:underline'
                                        : 'hover:bg-sidebar-accent',
                                )}
                            >
                                <Icon
                                    aria-hidden
                                    className={cn(
                                        'size-4 shrink-0',
                                        active
                                            ? 'text-primary'
                                            : 'text-muted-foreground',
                                    )}
                                />
                                <span className="min-w-0 [overflow-wrap:anywhere]">
                                    {label}
                                </span>
                                {badge > 0 && (
                                    <span
                                        aria-hidden={
                                            badgeLabel ? true : undefined
                                        }
                                        className="ms-auto px-1 text-xs font-semibold text-warning tabular-nums"
                                    >
                                        {badge}
                                    </span>
                                )}
                                {badge > 0 && badgeLabel && (
                                    <span className="sr-only">
                                        {badgeLabel}
                                    </span>
                                )}
                            </Link>
                        </li>
                    ),
                )}
            </ul>
        </nav>
    );
}

/**
 * The frame of an app: a sidebar and the page as a sheet next to it. On a phone
 * the sheet fills the screen, the first pages move to a tab bar, and the rest
 * of the sidebar opens from "More".
 */
export function AppShell({
    brand,
    pages,
    aside,
    user,
    link = 'a',
    children,
}: {
    /** Logo and name. */
    brand: ReactNode;
    pages: ShellPage[];
    /** Under the pages: accounts, projects, recent items. */
    aside?: ReactNode;
    /** At the bottom: who is signed in, and their menu. */
    user?: ReactNode;
    /** The link of your router: `Link` from Next.js, Inertia, React Router… */
    link?: ElementType;
    children: ReactNode;
}) {
    const [more, setMore] = useState(false);
    const hasMore = pages.length > 5 || Boolean(aside) || Boolean(user);
    const tabs = hasMore ? pages.slice(0, 4) : pages;
    const Link = link;
    const close = () => setMore(false);

    return (
        <div
            className={cn(
                'min-h-svh bg-sidebar text-sm text-sidebar-foreground md:flex md:pr-[env(safe-area-inset-right)] md:pl-[env(safe-area-inset-left)]',
                // On a phone, what takes the keyboard focus stops above the tab bar.
                'max-md:[html:has(&)]:scroll-pb-[calc(4rem+env(safe-area-inset-bottom))]',
                // The page does not move when a list comes and makes it scroll.
                '[html:has(&)]:[scrollbar-gutter:stable]',
                // The ground also shows past the end of a scroll and in the room of the scrollbar,
                // where it darkens like the page when a window opens.
                'md:[html:has(&)]:bg-sidebar md:[html:has(&)]:transition-[background-color] md:[html:has(&)]:duration-200 md:[html:has(&):has(dialog[open])]:bg-[color-mix(in_srgb,var(--sidebar)_60%,black)]',
            )}
        >
            <a
                href="#content"
                className="sr-only z-50 rounded-lg bg-primary px-3 py-2 font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
            >
                Skip to content
            </a>
            <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col gap-6 overflow-y-auto overscroll-contain p-3 md:flex print:hidden">
                <div className="px-2.5 pt-2">{brand}</div>
                <PageLinks pages={pages} link={Link} />
                {aside}
                {user && <div className="mt-auto">{user}</div>}
            </aside>
            <main
                id="content"
                tabIndex={-1}
                className="min-h-svh min-w-0 flex-1 bg-background pb-(--tab-bar) text-foreground outline-none [--tab-bar:calc(4rem+env(safe-area-inset-bottom))] max-md:pr-[env(safe-area-inset-right)] max-md:pl-[env(safe-area-inset-left)] md:my-2 md:me-2 md:min-h-[calc(100svh-1rem)] md:rounded-xl md:border md:shadow-xs md:[--tab-bar:0px]"
            >
                {children}
            </main>
            <MobileTabBar label="Main">
                {tabs.map(({ href, ...page }) => (
                    <MobileTab
                        key={href}
                        {...page}
                        render={<Link href={href} />}
                    />
                ))}
                {hasMore && (
                    <MobileTab
                        icon={MenuIcon}
                        label="More"
                        aria-haspopup="dialog"
                        onClick={() => setMore(true)}
                    />
                )}
            </MobileTabBar>
            {hasMore && (
                <Modal open={more} onClose={close} title={brand}>
                    <div className="flex flex-col gap-6">
                        <PageLinks pages={pages} link={Link} onOpen={close} />
                        {aside}
                        {user}
                    </div>
                </Modal>
            )}
        </div>
    );
}
