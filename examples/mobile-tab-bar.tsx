'use client';

import { ChartPieIcon, ListIcon, MenuIcon, WalletIcon } from 'lucide-react';
import { useState } from 'react';
import { MobileTab, MobileTabBar } from '@/components/crdg/mobile-tab-bar';

const TABS = [
    { id: 'budget', icon: WalletIcon, label: 'Budget' },
    { id: 'accounts', icon: ListIcon, label: 'Accounts', badge: 3, badgeLabel: '3 transactions to sort' },
    { id: 'stats', icon: ChartPieIcon, label: 'Stats' },
];

export default function MobileTabBarExample() {
    const [page, setPage] = useState('budget');
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        // Stands in for the phone: `contain-layout` keeps the bar inside the frame.
        <div className="flex h-80 w-full max-w-xs items-center justify-center overflow-hidden rounded-xl border bg-background pb-16 contain-layout">
            <p className="text-muted-foreground">
                {menuOpen ? 'The menu opens here.' : TABS.find((tab) => tab.id === page)?.label}
            </p>
            {/* `md:block` is for this page only: the bar leaves on a wide screen. */}
            <MobileTabBar label="Main navigation" className="md:block">
                {TABS.map(({ id, ...tab }) => (
                    <MobileTab
                        key={id}
                        {...tab}
                        active={page === id && !menuOpen}
                        // The Link of your router goes here.
                        render={
                            <a
                                href={`#${id}`}
                                onClick={() => {
                                    setPage(id);
                                    setMenuOpen(false);
                                }}
                            />
                        }
                    />
                ))}
                <MobileTab icon={MenuIcon} label="More" onClick={() => setMenuOpen(true)} />
            </MobileTabBar>
        </div>
    );
}
