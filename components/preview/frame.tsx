'use client';

import { ChartNoAxesColumnIcon, HouseIcon, ListIcon, SettingsIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { Money } from '@/components/crdg/money';
import { AppShell } from '@/components/templates/app-shell';
import { HouseholdProvider, useHousehold } from './household';

const PAGES = [
    { href: '/preview/dashboard', label: 'Overview', icon: ChartNoAxesColumnIcon },
    { href: '/preview/transactions', label: 'Transactions', icon: ListIcon },
    { href: '/preview/settings', label: 'Settings', icon: SettingsIcon },
];

export function Brand() {
    return (
        <span className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background">
                <HouseIcon aria-hidden className="size-4" />
            </span>
            Household
        </span>
    );
}

function Accounts() {
    const id = useId();
    const { accounts } = useHousehold();

    return (
        <section aria-labelledby={id}>
            <h2 id={id} className="px-2.5 text-xs font-medium text-muted-foreground">
                Accounts
            </h2>
            <dl className="mt-1">
                {accounts.map(({ name, cents }) => (
                    <div key={name} className="flex min-h-9 items-center justify-between gap-3 px-2.5 py-1">
                        <dt className="min-w-0 [overflow-wrap:anywhere]">{name}</dt>
                        <dd className="text-xs text-muted-foreground">
                            <Money cents={cents} locale="en-GB" currency="EUR" />
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

function Shell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const { unsorted, settings } = useHousehold();
    // The preview of the shell shows it around the dashboard.
    const current = pathname === '/preview/app-shell' ? PAGES[0].href : pathname;

    return (
        <AppShell
            link={Link}
            brand={<Brand />}
            pages={PAGES.map((page) => ({
                ...page,
                active: current === page.href,
                ...(page.label === 'Transactions' && { badge: unsorted, badgeLabel: `${unsorted} to sort` }),
            }))}
            aside={<Accounts />}
            user={
                <div className="flex items-center gap-2.5 p-2">
                    <span
                        aria-hidden
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-xs font-medium text-foreground ring-1 ring-border"
                    >
                        {settings.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                        <span className="block font-medium [overflow-wrap:anywhere]">{settings.name}</span>
                        <Link
                            href="/preview/sign-in"
                            className="relative rounded-sm text-xs text-muted-foreground underline-offset-4 outline-current after:absolute after:-inset-x-2 after:-top-1 after:-bottom-2 hover:underline focus-visible:outline-2 pointer-coarse:after:-top-4 pointer-coarse:after:-bottom-3"
                        >
                            Sign out
                        </Link>
                    </span>
                </div>
            }
        >
            {children}
        </AppShell>
    );
}

/** The demo app around the templates. Signing in comes before it, so it has no sidebar. */
export function PreviewFrame({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    return (
        <HouseholdProvider>{pathname === '/preview/sign-in' ? children : <Shell>{children}</Shell>}</HouseholdProvider>
    );
}
