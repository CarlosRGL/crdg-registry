import type { LucideIcon } from 'lucide-react';
import { cloneElement } from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Navigation within reach of the thumb, on phones only: it leaves from `md` up,
 * where a sidebar has room. Leave space under the page, or its end stays behind
 * the bar: `pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0`.
 */
export function MobileTabBar({
    label,
    className,
    children,
}: {
    /** Names the navigation for screen readers. */
    label: string;
    className?: string;
    /** The `MobileTab`s, five at most. */
    children: ReactNode;
}) {
    return (
        <nav
            data-slot="mobile-tab-bar"
            aria-label={label}
            className={cn(
                'fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] backdrop-blur-md md:hidden print:hidden',
                className,
            )}
        >
            <ul className="flex">{children}</ul>
        </nav>
    );
}

export function MobileTab({
    icon: Icon,
    label,
    active = false,
    badge = 0,
    badgeLabel,
    render,
    className,
    ...props
}: Omit<ComponentProps<'button'>, 'children'> & {
    icon: LucideIcon;
    label: string;
    /** The page on screen, its sub-pages included. */
    active?: boolean;
    /** A count next to the icon. Nothing at 0. */
    badge?: number;
    /** What the count is, for screen readers: "3 transactions to sort". */
    badgeLabel?: string;
    /** The link of your router: `<Link href="/budget" />`. Without it, a button. */
    render?: ReactElement<{ className?: string }>;
}) {
    const tab = {
        ...props,
        'data-slot': 'mobile-tab',
        'aria-current': active ? ('page' as const) : undefined,
        className: cn(
            // A long press neither selects the label nor opens the preview of
            // the link. The press shows as a slight shrink.
            'relative flex min-h-12 min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-1 text-[0.6875rem] font-medium outline-current transition-[color,scale] duration-150 ease-out select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:-outline-offset-4 active:scale-[0.97]',
            active ? 'text-foreground' : 'text-muted-foreground',
            className,
            render?.props.className,
        ),
        children: (
            <>
                {/* The open page is not told by its color alone: its line is thicker. */}
                <Icon
                    aria-hidden
                    className="size-5"
                    strokeWidth={active ? 2.5 : 2}
                />
                <span
                    className={cn(
                        'max-w-full truncate',
                        active && 'font-semibold',
                    )}
                >
                    {label}
                </span>
                {badge > 0 && (
                    <span
                        data-slot="mobile-tab-badge"
                        aria-hidden={badgeLabel ? true : undefined}
                        className="absolute start-1/2 top-0.5 ms-1 min-w-4 rounded-full bg-primary px-1 text-center text-[0.625rem] leading-4 text-primary-foreground tabular-nums"
                    >
                        {badge > 99 ? '99+' : badge}
                    </span>
                )}
                {badge > 0 && badgeLabel && (
                    <span className="sr-only">{badgeLabel}</span>
                )}
            </>
        ),
    };

    return (
        <li className="flex min-w-0 flex-1">
            {render ? (
                cloneElement(render, tab)
            ) : (
                <button type="button" {...tab} />
            )}
        </li>
    );
}
