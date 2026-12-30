'use client';

import { useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { cn } from '@/lib/utils';

/** Dots in the tallest column. */
const ROWS = 7;
/** From one dot to the next, in drawing units: the drawing takes the width it is given. */
const PITCH = 10;
const RADIUS = 3;
/** Added between two weeks. */
const WEEK_GAP = 8;

export type SpendingDotsLabels = {
    /** Names the chart: "Spending per day. The highest: :amount, :date." */
    summary: string;
    /** The days that stand out this month: "Last 7 days". */
    lastSevenDays: string;
    /** The same in the first week of the month: "Since the 1st". */
    sinceFirst: string;
    /** The days that stand out in another month: "Highest week". Its dates follow. */
    highestWeek: string;
    /** "1 dot = :amount" */
    dot: string;
    /** What a hollow dot means: "over :amount". */
    over: string;
};

/** The smallest round amount (1, 2, 5, 10, 20, 50…) that brings `cents` within the rows. */
function dotValue(cents: number): number {
    for (let power = 100; ; power *= 10) {
        for (const factor of [1, 2, 5]) {
            if (cents <= power * factor * ROWS) {
                return power * factor;
            }
        }
    }
}

/**
 * What one dot is worth. One rent or one loan payment would flatten every
 * other day: the scale follows the usual days, and the few above it are cut.
 */
function scaleOf(days: number[]): number {
    const spent = days.filter((cents) => cents > 0).sort((a, b) => a - b);

    return dotValue(spent[Math.floor((spent.length - 1) * 0.85)] ?? 0);
}

function fill(text: string, values: Record<string, string>): string {
    return Object.entries(values).reduce(
        (result, [name, value]) => result.replaceAll(`:${name}`, value),
        text,
    );
}

/**
 * The spending of a month, one column of dots per day, one group per week.
 * The last seven days stand out; in another month, the week that cost the most.
 * Shows nothing when nothing was spent.
 */
export function SpendingDots({
    month,
    days,
    today,
    locale,
    currency,
    labels,
    className,
}: {
    /** `2026-12` */
    month: string;
    /** Cents spent on each day of the month, the 1st first; negative when refunds win. */
    days: number[];
    /** `2026-12-30`, from the server when the page is rendered there. */
    today: string;
    /** Language tag: `fr-FR`, `en-GB`. */
    locale: string;
    /** ISO code: `EUR`. */
    currency: string;
    labels: SpendingDotsLabels;
    className?: string;
}) {
    const [active, setActive] = useState<number>();

    if (!days.some((cents) => cents > 0)) {
        return null;
    }

    const isCurrent = today.startsWith(month);
    const present = isCurrent
        ? Number(today.slice(8, 10)) - 1
        : days.length - 1;
    // A transaction can be dated ahead: its day can be read too.
    const last = days.reduce(
        (max, cents, day) => (cents ? Math.max(day, max) : max),
        present,
    );

    const dateAt = (day: number) =>
        new Date(`${month}-${String(day + 1).padStart(2, '0')}T12:00:00`);
    // Weeks start on Monday.
    const offset = (dateAt(0).getDay() + 6) % 7;
    const weekOf = (day: number) => Math.floor((day + offset) / 7);
    const weeks = Array.from({ length: weekOf(days.length - 1) + 1 }, () => 0);
    days.forEach((cents, day) => (weeks[weekOf(day)] += cents));

    // Seven days rather than "this week": a week can start in the month before.
    const highest = weeks.indexOf(Math.max(...weeks));
    const isMarked = (day: number) =>
        isCurrent
            ? day > present - 7 && day <= present
            : weekOf(day) === highest;
    const markedDays = days.map((_, day) => day).filter(isMarked);
    const marked = markedDays.reduce((sum, day) => sum + days[day], 0);

    const step = scaleOf(days);
    const cut = days.some((cents) => Math.round(cents / step) > ROWS);
    const peak = days.indexOf(Math.max(...days));

    const centerOf = (day: number) =>
        day * PITCH + weekOf(day) * WEEK_GAP + PITCH / 2;
    const width = centerOf(days.length - 1) + PITCH / 2;
    const height = ROWS * PITCH;
    const percent = (day: number) => (centerOf(day) / width) * 100;

    const longDate = new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
    const shortDate = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
    });
    const exact = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
    });
    const round = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });
    const dateOf = (day: number) => longDate.format(dateAt(day));
    const amountOf = (cents: number) => exact.format(cents / 100);

    const onPointer = (event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width) * width;
        let nearest = 0;

        // The nearest column, so the whole height and the gaps are targets.
        for (let day = 1; day <= last; day++) {
            if (Math.abs(centerOf(day) - x) < Math.abs(centerOf(nearest) - x)) {
                nearest = day;
            }
        }

        setActive(nearest);
    };

    const read = active ?? present;

    const onKey = (event: KeyboardEvent) => {
        const next = {
            ArrowLeft: read - 1,
            ArrowDown: read - 1,
            ArrowRight: read + 1,
            ArrowUp: read + 1,
            PageDown: read - 7,
            PageUp: read + 7,
            Home: 0,
            End: last,
        }[event.key];

        if (next !== undefined) {
            event.preventDefault();
            setActive(Math.min(Math.max(next, 0), last));
        } else if (event.key === 'Escape') {
            setActive(undefined);
        }
    };

    return (
        <figure className={cn('space-y-2', className)}>
            <div
                // A slider: a screen reader says each day with its amount.
                role="slider"
                tabIndex={0}
                aria-label={fill(labels.summary, {
                    amount: amountOf(days[peak]),
                    date: dateOf(peak),
                })}
                aria-valuemin={1}
                aria-valuemax={last + 1}
                aria-valuenow={read + 1}
                aria-valuetext={`${dateOf(read)}, ${amountOf(days[read])}`}
                // A finger slides from one day to the next; up and down still scroll the page.
                className="relative touch-pan-y rounded-sm outline-offset-4 outline-current focus-visible:outline-2"
                onPointerMove={onPointer}
                onPointerDown={onPointer}
                onPointerLeave={() => setActive(undefined)}
                onKeyDown={onKey}
                onFocus={(event) =>
                    event.currentTarget.matches(':focus-visible') &&
                    setActive(present)
                }
                onBlur={() => setActive(undefined)}
            >
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="block w-full"
                >
                    {active !== undefined && (
                        <rect
                            x={centerOf(active) - PITCH / 2}
                            width={PITCH}
                            height={height}
                            rx={3}
                            className="fill-muted"
                        />
                    )}
                    {days.map((cents, day) => {
                        const wanted = Math.round(cents / step);
                        // Any spending shows, however small.
                        const count =
                            cents > 0 ? Math.min(Math.max(wanted, 1), ROWS) : 0;
                        const color = isMarked(day)
                            ? 'var(--series-2)'
                            : 'var(--series-other)';

                        return (
                            <g key={day}>
                                {/* A day without spending keeps its place. */}
                                {count === 0 && (
                                    <circle
                                        cx={centerOf(day)}
                                        cy={height - PITCH / 2}
                                        r={RADIUS}
                                        className="fill-border"
                                        opacity={day > present ? 0.5 : 1}
                                    />
                                )}
                                {Array.from({ length: count }, (_, row) => {
                                    // Hollow: the day goes on above the scale.
                                    const more =
                                        wanted > ROWS && row === ROWS - 1;

                                    return (
                                        <circle
                                            key={row}
                                            cx={centerOf(day)}
                                            cy={
                                                height - PITCH / 2 - row * PITCH
                                            }
                                            r={more ? RADIUS - 0.6 : RADIUS}
                                            fill={more ? 'none' : color}
                                            stroke={more ? color : undefined}
                                            strokeWidth={more ? 1.2 : undefined}
                                        />
                                    );
                                })}
                            </g>
                        );
                    })}
                </svg>
                <div className="relative mt-1 h-4 text-xs/4 text-muted-foreground tabular-nums">
                    {days.map((_, day) =>
                        day === 0 || weekOf(day) !== weekOf(day - 1) ? (
                            <span
                                key={day}
                                className="absolute -translate-x-1/2"
                                // Two digits stay inside when the month ends on a Monday.
                                style={{
                                    left: `min(${percent(day)}%, 100% - 1ch)`,
                                }}
                            >
                                {day + 1}
                            </span>
                        ) : null,
                    )}
                </div>
                {active !== undefined && (
                    <div
                        // Slides from one end to the other with the day, so it never leaves the card.
                        style={{
                            left: `${percent(active)}%`,
                            transform: `translateX(-${percent(active)}%)`,
                        }}
                        className="pointer-events-none absolute bottom-full z-10 mb-2 rounded-md border bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-md"
                    >
                        <span className="text-muted-foreground">
                            {dateOf(active)}
                        </span>{' '}
                        <span className="font-medium tabular-nums">
                            {amountOf(days[active])}
                        </span>
                    </div>
                )}
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-baseline gap-1.5">
                    <span
                        aria-hidden
                        className="size-2 shrink-0 rounded-full forced-color-adjust-none"
                        style={{ background: 'var(--series-2)' }}
                    />
                    <span>
                        {isCurrent
                            ? present >= 6
                                ? labels.lastSevenDays
                                : labels.sinceFirst
                            : `${labels.highestWeek} (${shortDate.formatRange(
                                  dateAt(markedDays[0]),
                                  dateAt(markedDays[markedDays.length - 1]),
                              )})`}{' '}
                        <span className="font-medium whitespace-nowrap text-foreground tabular-nums">
                            {amountOf(marked)}
                        </span>
                    </span>
                </span>
                <span className="flex items-center gap-3 tabular-nums">
                    <span>
                        {fill(labels.dot, { amount: round.format(step / 100) })}
                    </span>
                    {cut && (
                        <span className="flex items-baseline gap-1.5">
                            <span
                                aria-hidden
                                className="size-2 shrink-0 rounded-full border border-current"
                            />
                            {fill(labels.over, {
                                amount: round.format((step * ROWS) / 100),
                            })}
                        </span>
                    )}
                </span>
            </figcaption>
        </figure>
    );
}
