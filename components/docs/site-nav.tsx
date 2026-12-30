'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, type ReactNode } from 'react';
import { AUTHOR_URL, REPOSITORY_URL } from '@/lib/config';
import { categories, titleOf } from '@/lib/registry';
import { cn } from '@/lib/utils';

const GUIDES = [
    { href: '/', label: 'Introduction' },
    { href: '/installation', label: 'Installation' },
];

const LINK =
    'block rounded-md px-2 py-1 text-sm text-fg-2 outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 pointer-coarse:py-2.5';

function NavLink({ href, children, onNavigate }: { href: string; children: ReactNode; onNavigate?: () => void }) {
    const active = usePathname() === href;

    return (
        <li>
            <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                    LINK,
                    active && 'bg-card font-medium text-foreground shadow-xs ring-1 ring-border forced-colors:underline',
                )}
            >
                {children}
            </Link>
        </li>
    );
}

function NavGroup({ label, count, children }: { label: string; count?: number; children: ReactNode }) {
    const id = useId();

    return (
        <div>
            <p id={id} className="px-2 pb-1 text-xs font-medium text-muted-foreground">
                {label} {count && <span className="font-normal tabular-nums">{count}</span>}
            </p>
            <ul aria-labelledby={id} className="flex flex-col gap-0.5">
                {children}
            </ul>
        </div>
    );
}

export function SiteNav({ onNavigate }: { onNavigate?: () => void }) {
    return (
        <nav aria-label="Documentation" className="flex flex-col gap-5">
            <NavGroup label="Getting started">
                {GUIDES.map((guide) => (
                    <NavLink key={guide.href} href={guide.href} onNavigate={onNavigate}>
                        {guide.label}
                    </NavLink>
                ))}
                {/* On phones only: the header has no room for them there. */}
                <li className="sm:hidden">
                    <a href={REPOSITORY_URL} target="_blank" rel="noreferrer" className={LINK}>
                        GitHub<span className="sr-only"> (in a new tab)</span>
                    </a>
                </li>
                <li className="md:hidden">
                    <a href={AUTHOR_URL} target="_blank" rel="noopener" className={LINK}>
                        carlosrgl.com<span className="sr-only"> (in a new tab)</span>
                    </a>
                </li>
            </NavGroup>
            {categories.map((category) => (
                <NavGroup key={category.slug} label={category.label} count={category.items.length}>
                    {category.items.map((item) => (
                        <NavLink key={item.name} href={`/docs/${item.name}`} onNavigate={onNavigate}>
                            {titleOf(item)}
                        </NavLink>
                    ))}
                </NavGroup>
            ))}
        </nav>
    );
}
