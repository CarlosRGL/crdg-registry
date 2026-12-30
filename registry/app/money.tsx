import { formatMoney } from '@/lib/crdg/money';
import type { MoneyFormat } from '@/lib/crdg/money';
import { cn } from '@/lib/utils';

/** An amount on one line, in digits of equal width, red below zero. */
export function Money({
    cents,
    positive = false,
    plain = false,
    className,
    ...format
}: MoneyFormat & {
    cents: number;
    /** Green above zero, for what comes in. */
    positive?: boolean;
    /** No color, even below zero: a column of spending is all below zero. */
    plain?: boolean;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'whitespace-nowrap tabular-nums',
                !plain && cents < 0 && 'text-negative',
                positive && cents > 0 && 'text-positive',
                className,
            )}
        >
            {formatMoney(cents, format)}
        </span>
    );
}
