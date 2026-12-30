'use client';

import {
    ChevronLeftIcon,
    ChevronRightIcon,
    PlusIcon,
    WalletIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/crdg/empty-state';
import { LoadError } from '@/components/crdg/load-error';
import { Money } from '@/components/crdg/money';
import { SpendingDots } from '@/components/crdg/spending-dots';
import { StableLabel } from '@/components/crdg/stable-label';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** The language and the currency of your app. */
const FORMAT = { locale: 'en-GB', currency: 'EUR' };

export type Task = {
    id: string;
    icon: LucideIcon;
    tone: 'warning' | 'negative' | 'neutral';
    title: string;
    detail?: string;
    action: string;
    onAction: () => void;
};

export type Budget = {
    name: string;
    icon: LucideIcon;
    /** Cents. */
    planned: number;
    spent: number;
};

export type Payment = { id: string; name: string; date: string; cents: number };

export type DashboardData = {
    /** Cents spent each day, the 1st first. */
    days: number[];
    /** Cents spent the month before, up to the same day. */
    before: number;
    tasks: Task[];
    budgets: Budget[];
    payments: Payment[];
};

/** A finger needs 44 px, whatever the size drawn. */
const TOUCH =
    'relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2';

const TONES = {
    warning: 'bg-warning/10 text-warning',
    negative: 'bg-negative/10 text-negative',
    neutral: 'bg-muted text-muted-foreground',
};

const at = (date: string) => new Date(`${date}T12:00:00`);

const write = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(FORMAT.locale, options).format(date);

/** The twelve months of the year, so the arrow keeps its place under the pointer. */
const monthsOf = (year: number) =>
    Array.from({ length: 12 }, (_, month) =>
        write(new Date(year, month, 1), { month: 'long', year: 'numeric' }),
    );

/**
 * A month of spending: what was spent, what needs someone, what is left in each
 * budget and what is about to leave. The columns follow the width of the page,
 * not of the screen, so it fits next to any sidebar.
 */
export function Dashboard({
    month,
    today,
    first,
    data,
    error = false,
    onMonth,
    onAdd,
    onRetry,
}: {
    /** `2026-12` */
    month: string;
    /** `2026-12-30` */
    today: string;
    /** The oldest month there is, where the arrow stops. */
    first?: string;
    /** Nothing while it loads. */
    data?: DashboardData;
    /** It could not be loaded. A month already on screen stays there. */
    error?: boolean;
    /** One month back (-1) or forward (1). */
    onMonth: (step: -1 | 1) => void;
    onAdd: () => void;
    onRetry: () => Promise<unknown>;
}) {
    const isCurrent = today.startsWith(month);
    const isFirst = month === first;
    const months = monthsOf(Number(month.slice(0, 4)));
    const isEmpty =
        data && data.budgets.length === 0 && !data.days.some(Boolean);

    return (
        <div className="@container mx-auto max-w-6xl text-sm">
            <header className="flex flex-wrap items-center gap-1 px-4 pt-4 @3xl:px-6 @3xl:pt-6">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Previous month"
                    // Not `disabled`: the button keeps the keyboard focus.
                    aria-disabled={isFirst}
                    className={cn(TOUCH, '-ms-2.5 aria-disabled:opacity-40')}
                    onClick={() => !isFirst && onMonth(-1)}
                >
                    <ChevronLeftIcon className="rtl:rotate-180" />
                </Button>
                <h1 className="text-lg leading-9 font-semibold @3xl:text-xl">
                    <StableLabel
                        labels={months}
                        current={months[Number(month.slice(5)) - 1]}
                    />
                </h1>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Next month"
                    aria-disabled={isCurrent}
                    className={cn(TOUCH, 'aria-disabled:opacity-40')}
                    onClick={() => !isCurrent && onMonth(1)}
                >
                    <ChevronRightIcon className="rtl:rotate-180" />
                </Button>
                {/* An empty month has its own button. */}
                {!isEmpty && (
                    <Button
                        type="button"
                        // Alone on a narrow page, the icon sits in a square.
                        className={cn(
                            TOUCH,
                            'ms-auto @max-md:aspect-square @max-md:px-0!',
                        )}
                        onClick={onAdd}
                    >
                        <PlusIcon data-icon="inline-start" />
                        <span className="@max-md:sr-only">Add an expense</span>
                    </Button>
                )}
            </header>
            <div className="px-4 pt-6 pb-8 @3xl:px-6">
                {isEmpty ? (
                    <EmptyState
                        icon={WalletIcon}
                        title="Nothing spent yet."
                        description="Add an expense, or connect a bank account to fill the month by itself."
                        action={
                            <Button
                                type="button"
                                className={TOUCH}
                                onClick={onAdd}
                            >
                                Add an expense
                            </Button>
                        }
                    />
                ) : data ? (
                    <Month month={month} today={today} {...data} />
                ) : error ? (
                    <LoadError
                        title="The month could not be loaded."
                        description="Check your connection, then try again."
                        retryLabel="Try again"
                        onRetry={onRetry}
                    />
                ) : (
                    <DashboardSkeleton />
                )}
            </div>
        </div>
    );
}

function Month({
    month,
    today,
    days,
    before,
    tasks,
    budgets,
    payments,
}: DashboardData & { month: string; today: string }) {
    const framed = '@4xl:rounded-xl @4xl:border @4xl:p-5';

    return (
        <div className="grid gap-10 @4xl:grid-cols-[minmax(0,1fr)_20rem] @4xl:grid-rows-[auto_1fr]">
            <Spent month={month} today={today} days={days} before={before} />
            {/* A column of its own on a wide page. On a phone, the payments come after the budgets. */}
            <div className="contents @4xl:row-span-2 @4xl:flex @4xl:flex-col @4xl:gap-6">
                <div className={framed}>
                    <Tasks tasks={tasks} />
                </div>
                <div className={cn(framed, 'order-last')}>
                    <Payments payments={payments} />
                </div>
            </div>
            <Budgets budgets={budgets} />
        </div>
    );
}

function Section({
    title,
    aside,
    children,
}: {
    title: string;
    aside?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section>
            <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-semibold">{title}</h2>
                {aside && <p className="text-muted-foreground">{aside}</p>}
            </div>
            {children}
        </section>
    );
}

function Spent({
    month,
    today,
    days,
    before,
}: {
    month: string;
    today: string;
    days: number[];
    before: number;
}) {
    const spent = days.reduce((sum, cents) => sum + cents, 0);
    const difference = spent - before;
    const isCurrent = today.startsWith(month);
    const [year, number] = month.split('-').map(Number);
    // The same day a month earlier; the 30th for a 31st, the 28th in February.
    const lastDay = new Date(year, number - 1, 0).getDate();
    const point = new Date(
        year,
        number - 2,
        Math.min(Number(today.slice(8)), lastDay),
    );
    const than = isCurrent
        ? `on ${write(point, { day: 'numeric', month: 'long' })}`
        : `in ${write(point, { month: 'long' })}`;

    return (
        <section>
            <h2 className="text-muted-foreground">
                Spent{' '}
                {isCurrent
                    ? 'this month'
                    : `in ${write(at(`${month}-01`), { month: 'long' })}`}
            </h2>
            <p className="mt-0.5 text-3xl font-semibold tracking-tight">
                <Money
                    cents={spent}
                    plain
                    className="[overflow-wrap:anywhere] whitespace-normal"
                    {...FORMAT}
                />
            </p>
            <p className="mt-1 text-muted-foreground">
                {difference === 0 ? (
                    <>
                        The same as{' '}
                        <span className="whitespace-nowrap">{than}</span>
                    </>
                ) : (
                    <>
                        <Money
                            cents={Math.abs(difference)}
                            plain
                            className="font-medium text-foreground"
                            {...FORMAT}
                        />{' '}
                        {difference > 0 ? 'more' : 'less'} than{' '}
                        <span className="whitespace-nowrap">{than}</span>
                    </>
                )}
            </p>
            <SpendingDots
                month={month}
                days={days}
                today={today}
                {...FORMAT}
                labels={{
                    summary: 'Spending per day. The highest: :amount, :date.',
                    lastSevenDays: 'Last 7 days',
                    sinceFirst: 'Since the 1st',
                    highestWeek: 'Highest week',
                    dot: '1 dot = :amount',
                    over: 'over :amount',
                }}
                className="mt-6"
            />
        </section>
    );
}

function Tasks({ tasks }: { tasks: Task[] }) {
    return (
        <Section title="To do">
            {tasks.length === 0 ? (
                <p className="mt-2 text-muted-foreground">Nothing needs you.</p>
            ) : (
                <ul className="mt-4 flex flex-col gap-5">
                    {tasks.map(
                        ({
                            id,
                            icon: Icon,
                            tone,
                            title,
                            detail,
                            action,
                            onAction,
                        }) => (
                            <li key={id} className="flex gap-3">
                                <span
                                    className={cn(
                                        'flex size-8 shrink-0 items-center justify-center rounded-lg',
                                        TONES[tone],
                                    )}
                                >
                                    <Icon aria-hidden className="size-4" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium [overflow-wrap:anywhere]">
                                        {title}
                                    </p>
                                    {detail && (
                                        <p className="[overflow-wrap:anywhere] text-muted-foreground">
                                            {detail}
                                        </p>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        // Some languages need more words: they wrap.
                                        className={cn(
                                            TOUCH,
                                            'mt-2 h-auto min-h-7 max-w-full py-1 text-start whitespace-normal',
                                        )}
                                        onClick={onAction}
                                    >
                                        {action}
                                    </Button>
                                </div>
                            </li>
                        ),
                    )}
                </ul>
            )}
        </Section>
    );
}

function Budgets({ budgets }: { budgets: Budget[] }) {
    const left = budgets.reduce(
        (sum, { planned, spent }) => sum + planned - spent,
        0,
    );

    return (
        <Section
            title="Budgets"
            aside={
                <>
                    <Money cents={Math.abs(left)} plain {...FORMAT} />{' '}
                    {left < 0 ? 'over' : 'left'}
                </>
            }
        >
            {/* One grid for all the rows: every bar has the same length, whatever the amounts. */}
            <ul className="mt-2 grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-x-3 @2xl:grid-cols-[2rem_9rem_minmax(3rem,1fr)_auto_auto] @2xl:gap-x-4">
                {budgets.map(({ name, icon: Icon, planned, spent }) => {
                    const over = spent > planned;

                    return (
                        <li
                            key={name}
                            className="col-span-full grid min-h-18 grid-cols-subgrid content-center items-center gap-y-1.5 py-1 @2xl:min-h-12"
                        >
                            <span className="row-span-3 flex size-8 items-center justify-center self-start rounded-lg bg-muted text-muted-foreground @2xl:row-span-1 @2xl:self-auto">
                                <Icon aria-hidden className="size-4" />
                            </span>
                            <span className="font-medium [overflow-wrap:anywhere]">
                                {name}
                            </span>
                            <span
                                aria-hidden
                                className="col-span-2 col-start-2 row-start-2 h-1.5 overflow-hidden rounded-full bg-muted @2xl:col-span-1 @2xl:col-start-3 @2xl:row-start-1 forced-colors:border"
                            >
                                <span
                                    className={cn(
                                        'block h-full rounded-full forced-colors:bg-[CanvasText]',
                                        over
                                            ? 'bg-negative'
                                            : 'bg-foreground/75',
                                    )}
                                    // A refund can bring the spending under zero, and a budget can be zero.
                                    style={{
                                        width: `${over ? 100 : (Math.max(spent, 0) / Math.max(planned, 1)) * 100}%`,
                                    }}
                                />
                            </span>
                            <span className="col-span-2 col-start-2 row-start-3 text-xs text-muted-foreground @2xl:col-span-1 @2xl:col-start-4 @2xl:row-start-1 @2xl:text-end @2xl:text-sm">
                                <Money cents={spent} plain {...FORMAT} /> of{' '}
                                <Money cents={planned} plain {...FORMAT} />
                            </span>
                            <span
                                className={cn(
                                    'col-start-3 row-start-1 text-end font-medium whitespace-nowrap @2xl:col-start-5',
                                    over && 'text-negative',
                                )}
                            >
                                <Money
                                    cents={Math.abs(planned - spent)}
                                    plain
                                    {...FORMAT}
                                />{' '}
                                {over ? 'over' : 'left'}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </Section>
    );
}

function Payments({ payments }: { payments: Payment[] }) {
    return (
        <Section title="Coming up">
            {payments.length === 0 ? (
                <p className="mt-2 text-muted-foreground">
                    No payment planned.
                </p>
            ) : (
                <ul className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4">
                    {payments.map(({ id, name, date, cents }) => (
                        <li
                            key={id}
                            className="col-span-full grid min-h-10 grid-cols-subgrid items-center py-1"
                        >
                            <time
                                dateTime={date}
                                className="text-muted-foreground tabular-nums"
                            >
                                {write(at(date), {
                                    weekday: 'short',
                                    day: 'numeric',
                                    month: 'short',
                                })}
                            </time>
                            <span className="[overflow-wrap:anywhere]">
                                {name}
                            </span>
                            <Money
                                cents={cents}
                                plain
                                className="text-end"
                                {...FORMAT}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    );
}

/** The same places as the month, so nothing moves when it arrives. */
function DashboardSkeleton() {
    const bar = 'animate-pulse rounded-md bg-muted motion-reduce:animate-none';

    return (
        <div
            role="status"
            className="grid gap-10 @4xl:grid-cols-[minmax(0,1fr)_20rem]"
        >
            <span className="sr-only">Loading the month</span>
            <div className="flex flex-col gap-10">
                <div>
                    <div className={cn(bar, 'h-5 w-32')} />
                    <div className={cn(bar, 'mt-1.5 h-8 w-44')} />
                    <div className={cn(bar, 'mt-2 h-5 w-64 max-w-full')} />
                    <div className={cn(bar, 'mt-6 aspect-[332/96]')} />
                </div>
                <div>
                    <div className={cn(bar, 'h-5 w-20')} />
                    {Array.from({ length: 6 }, (_, row) => (
                        <div
                            key={row}
                            className="flex min-h-18 items-center gap-3 @2xl:min-h-12"
                        >
                            <div className={cn(bar, 'size-8 rounded-lg')} />
                            <div className={cn(bar, 'h-4 flex-1')} />
                        </div>
                    ))}
                </div>
            </div>
            <div className="flex flex-col gap-5 @4xl:self-start @4xl:rounded-xl @4xl:border @4xl:p-5">
                {Array.from({ length: 5 }, (_, row) => (
                    <div key={row} className={cn(bar, 'h-10')} />
                ))}
            </div>
        </div>
    );
}
