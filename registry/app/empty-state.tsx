import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** What a page or a list shows when it has nothing to show. */
export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    bare = false,
    role,
    className,
}: {
    icon?: LucideIcon;
    /** What is missing, in one sentence. */
    title: ReactNode;
    /** What will be shown here, or how to fill it. */
    description?: ReactNode;
    /** The button, when there is something to do. */
    action?: ReactNode;
    /** No frame: inside a card, a list or a table that already has one. */
    bare?: boolean;
    role?: 'alert' | 'status';
    className?: string;
}) {
    return (
        <div
            role={role}
            className={cn(
                'flex flex-col items-center px-6 py-10 text-center [overflow-wrap:anywhere]',
                !bare && 'rounded-xl border border-dashed',
                className,
            )}
        >
            {Icon && (
                <Icon
                    aria-hidden
                    className="mb-3 size-8 text-muted-foreground"
                    strokeWidth={1.5}
                />
            )}
            <p className="font-medium">{title}</p>
            {description && (
                <div className="mt-1 max-w-md text-sm text-balance text-muted-foreground">
                    {description}
                </div>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
