import { cn } from '@/lib/utils';

/**
 * Shows `current` at the width of the widest of `labels`. A button whose text
 * changes (Copy, then Copied) keeps its size, and so does a month between its
 * two arrows: what sits next to it stays put.
 */
export function StableLabel({
    labels,
    current,
    className,
}: {
    /** Every text that can take this place. */
    labels: string[];
    current: string;
    className?: string;
}) {
    return (
        <span className={cn('inline-grid justify-items-center', className)}>
            {/* `current` shows even when it is missing from `labels`. */}
            {[...new Set([...labels, current])].map((label) => (
                <span
                    key={label}
                    className={cn(
                        '[grid-area:1/1]',
                        label !== current && 'invisible',
                    )}
                >
                    {label}
                </span>
            ))}
        </span>
    );
}
