'use client';

import {
    ChevronDownIcon,
    PlusIcon,
    ReceiptTextIcon,
    SearchIcon,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { EmptyState } from '@/components/crdg/empty-state';
import { LoadError } from '@/components/crdg/load-error';
import { Money } from '@/components/crdg/money';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/crdg/money';
import { cn } from '@/lib/utils';

/** The language and the currency of your app. */
const FORMAT = { locale: 'en-GB', currency: 'EUR' };

/** Rows added by "Show more", rounded up to whole days. */
const PAGE = 40;

export type Transaction = {
    id: string;
    /** `2026-12-30` */
    date: string;
    payee: string;
    account: string;
    /** Nothing until someone sorts it. */
    category?: string;
    /** Cents, negative for money out. */
    cents: number;
};

const FILTERS = {
    all: { label: 'All', keeps: () => true },
    unsorted: {
        label: 'To sort',
        keeps: ({ category }: Transaction) => !category,
    },
    in: { label: 'Money in', keeps: ({ cents }: Transaction) => cents > 0 },
    out: { label: 'Money out', keeps: ({ cents }: Transaction) => cents < 0 },
};

export type TransactionFilter = keyof typeof FILTERS;

/** Some languages have more than two forms: `few`, `many`. */
const FORMS: Partial<Record<Intl.LDMLPluralRule, string>> = {
    one: 'transaction',
};

const write = (count: number) =>
    new Intl.NumberFormat(FORMAT.locale).format(count);

const countOf = (count: number) => {
    const form = new Intl.PluralRules(FORMAT.locale).select(count);

    return `${write(count)} ${FORMS[form] ?? 'transactions'}`;
};

/** A finger needs 44 px, whatever the size drawn. */
const TOUCH =
    'relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2';

/** Without capitals nor accents: "cafe" finds "Café". */
const plain = (text: string) =>
    text
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .trim();

const textOf = ({ payee, category = '', account, cents }: Transaction) =>
    plain(
        `${payee} ${category} ${account} ${formatMoney(Math.abs(cents), FORMAT)}`,
    );

const totalOf = (transactions: Transaction[]) =>
    transactions.reduce((sum, { cents }) => sum + cents, 0);

function writeDay(date: string, today: string) {
    return new Intl.DateTimeFormat(FORMAT.locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        ...(date.slice(0, 4) !== today.slice(0, 4) && { year: 'numeric' }),
    }).format(new Date(`${date}T12:00:00`));
}

/** Whole days: a total that leaves out the end of its day would be wrong. */
function firstOf(transactions: Transaction[], limit: number) {
    const last = transactions[Math.min(limit, transactions.length) - 1];

    return transactions.filter(({ date }) => date >= (last?.date ?? ''));
}

function byDay(transactions: Transaction[]) {
    const days = new Map<string, Transaction[]>();

    for (const transaction of transactions) {
        days.set(transaction.date, [
            ...(days.get(transaction.date) ?? []),
            transaction,
        ]);
    }

    return [...days];
}

/**
 * Every transaction, one group per day, with a search and the ones that still
 * need a category. The columns follow the width of the page: two lines per
 * transaction on a phone, one on a computer.
 */
export function Transactions({
    transactions,
    categories,
    today,
    error = false,
    defaultFilter = 'all',
    defaultSearch = '',
    onSort,
    onAdd,
    onRetry,
}: {
    /** The most recent first. Nothing while they load. */
    transactions?: Transaction[];
    categories: string[];
    /** `2026-12-30` */
    today: string;
    /** They could not be loaded. A list already on screen stays there. */
    error?: boolean;
    /** For a link from another page: "3 transactions to sort". */
    defaultFilter?: TransactionFilter;
    defaultSearch?: string;
    /** Someone chose a category. */
    onSort: (id: string, category: string) => void;
    onAdd: () => void;
    onRetry: () => Promise<unknown>;
}) {
    const isEmpty = transactions?.length === 0;

    return (
        <div className="@container mx-auto max-w-6xl text-sm">
            <header className="flex items-center justify-between gap-4 px-4 pt-4 @3xl:px-6 @3xl:pt-6">
                <h1 className="text-lg leading-9 font-semibold @3xl:text-xl">
                    Transactions
                </h1>
                {/* An empty page has its own button. */}
                {!isEmpty && (
                    <Button
                        type="button"
                        // Alone on a narrow page, the icon sits in a square.
                        className={cn(
                            TOUCH,
                            '@max-md:aspect-square @max-md:px-0!',
                        )}
                        onClick={onAdd}
                    >
                        <PlusIcon data-icon="inline-start" />
                        <span className="@max-md:sr-only">
                            Add a transaction
                        </span>
                    </Button>
                )}
            </header>
            <div className="px-4 pt-4 pb-8 @3xl:px-6">
                {isEmpty ? (
                    <EmptyState
                        icon={ReceiptTextIcon}
                        title="No transactions yet."
                        description="Add the first one, or connect a bank account to bring them in by themselves."
                        action={
                            <Button
                                type="button"
                                className={TOUCH}
                                onClick={onAdd}
                            >
                                Add a transaction
                            </Button>
                        }
                    />
                ) : transactions ? (
                    <List
                        transactions={transactions}
                        categories={categories}
                        today={today}
                        defaultFilter={defaultFilter}
                        defaultSearch={defaultSearch}
                        onSort={onSort}
                    />
                ) : error ? (
                    <LoadError
                        title="The transactions could not be loaded."
                        description="Check your connection, then try again."
                        retryLabel="Try again"
                        onRetry={onRetry}
                    />
                ) : (
                    <ListSkeleton />
                )}
            </div>
        </div>
    );
}

function List({
    transactions,
    categories,
    today,
    defaultFilter,
    defaultSearch,
    onSort,
}: {
    transactions: Transaction[];
    categories: string[];
    today: string;
    defaultFilter: TransactionFilter;
    defaultSearch: string;
    onSort: (id: string, category: string) => void;
}) {
    const [filter, setFilter] = useState(defaultFilter);
    const [search, setSearch] = useState(defaultSearch);
    const [limit, setLimit] = useState(PAGE);
    // Sorted since the question was asked: they no longer match, but a row must not
    // leave from under the finger that just used it.
    const [kept, setKept] = useState<string[]>([]);
    const list = useRef<HTMLDivElement>(null);

    const words = plain(search);
    const found = transactions.filter(
        (transaction) =>
            kept.includes(transaction.id) ||
            (FILTERS[filter].keeps(transaction) &&
                (!words || textOf(transaction).includes(words))),
    );
    const unsorted = transactions.filter(FILTERS.unsorted.keeps).length;
    const shown = firstOf(found, limit);
    const next = firstOf(found, shown.length + PAGE).length - shown.length;

    const ask = (question: { filter?: TransactionFilter; search?: string }) => {
        setFilter(question.filter ?? filter);
        setSearch(question.search ?? search);
        setLimit(PAGE);
        setKept([]);
    };

    const sort = (id: string, category: string) => {
        setKept([...kept, id]);
        onSort(id, category);
    };

    /** The button moves away, or leaves: the focus goes to the first new row. */
    const showMore = () => {
        flushSync(() => setLimit(shown.length + PAGE));
        list.current
            ?.querySelectorAll('li')
            [shown.length]?.focus({ preventScroll: true });
    };

    return (
        <>
            <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
                <div className="relative @2xl:w-72">
                    <SearchIcon
                        aria-hidden
                        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        type="search"
                        aria-label="Search the transactions"
                        placeholder="Name, category or amount"
                        className="ps-9 pointer-coarse:h-11"
                        value={search}
                        onChange={(event) =>
                            ask({ search: event.target.value })
                        }
                    />
                </div>
                <div
                    role="group"
                    aria-label="Show"
                    className="flex flex-wrap rounded-lg bg-muted p-0.5"
                >
                    {(Object.keys(FILTERS) as TransactionFilter[]).map((id) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={id === filter}
                            onClick={() => ask({ filter: id })}
                            className="flex h-8 flex-auto touch-manipulation items-center justify-center gap-1.5 rounded-md px-2 font-medium whitespace-nowrap text-muted-foreground outline-current transition-colors select-none [-webkit-tap-highlight-color:transparent] hover:text-foreground focus-visible:outline-2 active:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs @md:px-3 dark:aria-pressed:bg-foreground/12 forced-colors:aria-pressed:underline pointer-coarse:h-10"
                        >
                            {FILTERS[id].label}
                            {id === 'unsorted' && unsorted > 0 && (
                                <span className="font-semibold text-warning tabular-nums">
                                    {write(unsorted)}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-4 flex justify-between gap-4 text-muted-foreground tabular-nums">
                <p role="status" className="min-w-0 [overflow-wrap:anywhere]">
                    {found.length > 0
                        ? countOf(found.length)
                        : words
                          ? `Nothing matches “${search.trim()}”.`
                          : filter === 'unsorted'
                            ? 'Every transaction has its category.'
                            : 'Nothing here yet.'}
                </p>
                {found.length > 0 && (
                    <p className="whitespace-nowrap">
                        Total <Money cents={totalOf(found)} plain {...FORMAT} />
                    </p>
                )}
            </div>

            {/* One grid for all the days: the columns do not move from one to the next. */}
            <div
                ref={list}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(10rem,1fr)_auto] @2xl:gap-x-6"
            >
                {byDay(shown).map(([date, ofDay]) => (
                    <section
                        key={date}
                        className="col-span-full mt-6 grid grid-cols-subgrid first:mt-4"
                    >
                        <div className="col-span-full flex justify-between gap-4 pb-2">
                            <h2 className="font-semibold">
                                {writeDay(date, today)}
                            </h2>
                            <Money
                                cents={totalOf(ofDay)}
                                plain
                                className="text-muted-foreground"
                                {...FORMAT}
                            />
                        </div>
                        <ul className="col-span-full grid grid-cols-subgrid">
                            {ofDay.map((transaction) => (
                                <Row
                                    key={transaction.id}
                                    transaction={transaction}
                                    categories={categories}
                                    onSort={(category) =>
                                        sort(transaction.id, category)
                                    }
                                />
                            ))}
                        </ul>
                    </section>
                ))}
            </div>

            {next > 0 && (
                <Button
                    type="button"
                    variant="outline"
                    className={cn(TOUCH, 'mx-auto mt-6 flex')}
                    onClick={showMore}
                >
                    Show {write(next)} more
                </Button>
            )}
        </>
    );
}

function Row({
    transaction: { payee, account, category, cents },
    categories,
    onSort,
}: {
    transaction: Transaction;
    categories: string[];
    onSort: (category: string) => void;
}) {
    return (
        <li
            tabIndex={-1}
            className="col-span-full grid min-h-16 grid-cols-subgrid content-center items-center gap-y-0.5 border-t py-2 -outline-offset-2 outline-current focus-visible:outline-2 @2xl:min-h-11 @2xl:py-1.5"
        >
            <span className="font-medium [overflow-wrap:anywhere]">
                {payee}
            </span>
            <Money
                cents={cents}
                plain
                positive
                className="text-end font-medium"
                {...FORMAT}
            />
            <CategoryPicker
                label={`Category of ${payee}`}
                category={category}
                categories={categories}
                onSort={onSort}
                className="@2xl:col-start-3 @2xl:row-start-1"
            />
            {/* On a phone, a long account leaves its place to the names. */}
            <span className="max-w-36 justify-self-end text-end [overflow-wrap:anywhere] text-muted-foreground @2xl:col-start-2 @2xl:row-start-1 @2xl:max-w-none @2xl:justify-self-start @2xl:text-start">
                {account}
            </span>
        </li>
    );
}

/** The list of the browser, under a label that can be drawn. A phone opens its own wheel. */
function CategoryPicker({
    label,
    category,
    categories,
    onSort,
    className,
}: {
    label: string;
    category?: string;
    categories: string[];
    onSort: (category: string) => void;
    className?: string;
}) {
    const choices =
        category && !categories.includes(category)
            ? [category, ...categories]
            : categories;

    return (
        <span
            className={cn(
                'relative inline-flex w-fit max-w-full items-center gap-1 rounded-md outline-current transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
                category
                    ? 'text-muted-foreground hover:text-foreground'
                    : '-ms-1.5 bg-warning/8 px-1.5 py-0.5 font-medium text-warning',
                className,
            )}
        >
            <span aria-hidden className="min-w-0 [overflow-wrap:anywhere]">
                {category ?? 'Choose a category'}
            </span>
            <ChevronDownIcon
                aria-hidden
                className="size-3.5 shrink-0 opacity-70"
            />
            <select
                aria-label={label}
                value={category ?? ''}
                onChange={(event) => onSort(event.target.value)}
                // 16 px: iOS zooms on a smaller field, and stays zoomed.
                className="absolute inset-x-0 top-1/2 h-7 min-h-full w-full -translate-y-1/2 cursor-pointer text-base opacity-0 pointer-coarse:h-11"
            >
                {!category && (
                    <option value="" disabled>
                        Choose a category
                    </option>
                )}
                {choices.map((choice) => (
                    <option key={choice}>{choice}</option>
                ))}
            </select>
        </span>
    );
}

/** Rows of the final size, so nothing moves when they arrive. */
function ListSkeleton() {
    const bar = 'animate-pulse rounded-md bg-muted motion-reduce:animate-none';

    return (
        <div role="status">
            <span className="sr-only">Loading the transactions</span>
            <div className="flex flex-col gap-3 @2xl:flex-row @2xl:justify-between">
                <div className={cn(bar, 'h-9 @2xl:w-72')} />
                <div className={cn(bar, 'h-9 @2xl:w-80')} />
            </div>
            <div className={cn(bar, 'mt-4 mb-6 h-5 w-28')} />
            {Array.from({ length: 9 }, (_, row) => (
                <div
                    key={row}
                    className="flex min-h-16 items-center justify-between gap-6 border-t @2xl:min-h-11"
                >
                    <div className={cn(bar, 'h-4 w-2/5')} />
                    <div className={cn(bar, 'h-4 w-16')} />
                </div>
            ))}
        </div>
    );
}
