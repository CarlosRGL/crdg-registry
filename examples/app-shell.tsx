'use client';

import { ChartNoAxesColumnIcon, ListIcon, SettingsIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/templates/app-shell';

const PAGES = [
    { href: '/overview', label: 'Overview', icon: ChartNoAxesColumnIcon },
    { href: '/transactions', label: 'Transactions', icon: ListIcon, badge: 3, badgeLabel: '3 to sort' },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
];

/** The layout of the pages behind the sign in. */
export default function AppLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    return (
        <AppShell
            link={Link}
            brand={<span className="font-semibold">Household</span>}
            pages={PAGES.map((page) => ({ ...page, active: pathname.startsWith(page.href) }))}
            user={<p className="px-2.5 py-2">Alex Martin</p>}
        >
            {children}
        </AppShell>
    );
}
