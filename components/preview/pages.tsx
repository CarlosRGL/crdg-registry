'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import type { ComponentType } from 'react';
import { AddTransaction } from '@/components/templates/add-transaction';
import { Dashboard } from '@/components/templates/dashboard';
import { Settings } from '@/components/templates/settings';
import { SignIn } from '@/components/templates/sign-in';
import { Transactions } from '@/components/templates/transactions';
import type { TransactionFilter } from '@/components/templates/transactions';
import { Brand } from './frame';
import { monthAt, useHousehold } from './household';
import { CATEGORIES, FIRST_MONTH, TODAY } from './sample';

type Query = { state?: string; filter?: string; search?: string };

/** Stands in for the time a server takes. */
const answer = () => new Promise((resolve) => setTimeout(resolve, 900));

/** The second attempt gets through: the page comes back with its data. */
function useRetry() {
    const router = useRouter();
    const pathname = usePathname();

    return async () => {
        await answer();
        router.replace(pathname);
    };
}

/** The form that adds a transaction, for the two pages that open it. */
function useAdding() {
    const [open, setOpen] = useState(false);
    const { accounts, add } = useHousehold();

    return {
        start: () => setOpen(true),
        form: (
            <AddTransaction
                open={open}
                today={TODAY}
                categories={CATEGORIES}
                accounts={accounts.map(({ name }) => name)}
                onClose={() => setOpen(false)}
                onAdd={async (transaction) => {
                    await answer();
                    add(transaction);
                }}
            />
        ),
    };
}

function DashboardPreview({ state }: Query) {
    const [month, setMonth] = useState(TODAY.slice(0, 7));
    const { dashboardOf } = useHousehold();
    const adding = useAdding();
    const retry = useRetry();
    const data = {
        loading: undefined,
        error: undefined,
        empty: { days: [], before: 0, tasks: [], budgets: [], payments: [] },
    };

    return (
        <>
            <Dashboard
                month={month}
                today={TODAY}
                data={state && state in data ? data[state as keyof typeof data] : dashboardOf(month)}
                error={state === 'error'}
                first={FIRST_MONTH}
                onMonth={(step) => setMonth(monthAt(month, step))}
                onAdd={adding.start}
                onRetry={retry}
            />
            {adding.form}
        </>
    );
}

function TransactionsPreview({ state, filter, search }: Query) {
    const { entries, sort } = useHousehold();
    const adding = useAdding();
    const retry = useRetry();

    return (
        <>
            <Transactions
                // Another link to this page asks another question.
                key={`${filter}/${search}`}
                transactions={state === 'loading' || state === 'error' ? undefined : state === 'empty' ? [] : entries}
                categories={CATEGORIES}
                today={TODAY}
                error={state === 'error'}
                defaultFilter={filter as TransactionFilter}
                defaultSearch={search}
                onSort={sort}
                onAdd={adding.start}
                onRetry={retry}
            />
            {adding.form}
        </>
    );
}

function SettingsPreview({ state }: Query) {
    const router = useRouter();
    const { settings, setSettings } = useHousehold();
    const retry = useRetry();

    return (
        <Settings
            values={state === 'loading' || state === 'error' ? undefined : settings}
            error={state === 'error'}
            onSave={async (values) => {
                await answer();

                const wrong = {
                    ...(!values.name && { name: 'Write your name.' }),
                    ...(!/^\S+@\S+$/.test(values.email) && {
                        email: 'Write your email address, such as alex@example.com.',
                    }),
                };

                if (Object.keys(wrong).length > 0) {
                    return wrong;
                }

                setSettings(values);
            }}
            onDelete={async () => {
                await answer();
                router.push('/preview/sign-in');
            }}
            onRetry={retry}
        />
    );
}

function SignInPreview() {
    const router = useRouter();

    return (
        <>
            <SignIn
                brand={<Brand />}
                link={Link}
                forgotHref="/preview/sign-in"
                signUpHref="/preview/sign-in"
                onSignIn={async ({ password }) => {
                    await answer();

                    if (password !== 'demo') {
                        return 'Wrong email address or password. Check both, then try again.';
                    }

                    router.push('/preview/dashboard');
                }}
            />
            <footer className="absolute inset-x-0 bottom-0 p-4 text-center text-sm text-muted-foreground">
                In this preview, any email address goes with the password “demo”.
            </footer>
        </>
    );
}

const PREVIEWS: Record<string, ComponentType<Query>> = {
    'app-shell': DashboardPreview,
    dashboard: DashboardPreview,
    transactions: TransactionsPreview,
    settings: SettingsPreview,
    'sign-in': SignInPreview,
};

function WithQuery({ page: Page }: { page: ComponentType<Query> }) {
    return <Page {...Object.fromEntries(useSearchParams())} />;
}

export function Preview({ name }: { name: string }) {
    const Page = PREVIEWS[name];

    return (
        // The static page has the usual state; the address may ask for another one.
        <Suspense fallback={<Page />}>
            <WithQuery page={Page} />
        </Suspense>
    );
}
