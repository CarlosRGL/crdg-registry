'use client';

import {
    CarIcon,
    ClapperboardIcon,
    HeartPulseIcon,
    HouseIcon,
    InboxIcon,
    ShoppingBasketIcon,
    ToyBrickIcon,
    TriangleAlertIcon,
    UtensilsIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createContext, use, useState } from 'react';
import type { ReactNode } from 'react';
import type { DashboardData } from '@/components/templates/dashboard';
import type { SettingsValues } from '@/components/templates/settings';
import type { Transaction } from '@/components/templates/transactions';
import { formatMoney } from '@/lib/crdg/money';
import { ACCOUNTS, ENTRIES, PAYMENTS, PLANNED, SETTINGS, TODAY } from './sample';

const ICONS: Record<string, LucideIcon> = {
    Home: HouseIcon,
    Groceries: ShoppingBasketIcon,
    Car: CarIcon,
    Restaurants: UtensilsIcon,
    Children: ToyBrickIcon,
    Leisure: ClapperboardIcon,
    Health: HeartPulseIcon,
};

/** The month `step` months away: ("2026-12", 1) → "2027-01". */
export function monthAt(month: string, step: number) {
    const [year, number] = month.split('-').map(Number);

    return new Date(Date.UTC(year, number - 1 + step, 1)).toISOString().slice(0, 7);
}

const total = (entries: { cents: number }[]) => entries.reduce((sum, { cents }) => sum + cents, 0);

function spentPerDay(entries: Transaction[], month: string) {
    const [year, number] = month.split('-').map(Number);
    const days = Array.from({ length: new Date(year, number, 0).getDate() }, () => 0);

    for (const { date, cents } of entries) {
        if (date.startsWith(month) && cents < 0) {
            days[Number(date.slice(8)) - 1] -= cents;
        }
    }

    return days;
}

type Household = {
    entries: Transaction[];
    unsorted: number;
    accounts: { name: string; cents: number }[];
    settings: SettingsValues;
    setSettings: (settings: SettingsValues) => void;
    dashboardOf: (month: string) => DashboardData;
    add: (entry: Omit<Transaction, 'id'>) => void;
    sort: (id: string, category: string) => void;
};

const Context = createContext<Household | null>(null);

export const useHousehold = () => use(Context)!;

/** The state of the demo app: what is added on one page shows on the others. */
export function HouseholdProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [entries, setEntries] = useState<Transaction[]>(ENTRIES);
    const [settings, setSettings] = useState(SETTINGS);
    const unsorted = entries.filter(({ category }) => !category).length;

    const dashboardOf = (month: string): DashboardData => {
        const before = spentPerDay(entries, monthAt(month, -1));
        const budgets = PLANNED.map(([name, planned]) => ({
            name,
            icon: ICONS[name],
            planned,
            spent: -total(entries.filter(({ date, category }) => date.startsWith(month) && category === name)),
        }));

        return {
            days: spentPerDay(entries, month),
            before: before
                .slice(0, TODAY.startsWith(month) ? Number(TODAY.slice(8)) : undefined)
                .reduce((sum, cents) => sum + cents, 0),
            tasks: [
                ...(unsorted > 0
                    ? [
                          {
                              id: 'sort',
                              icon: InboxIcon,
                              tone: 'warning' as const,
                              title: unsorted === 1 ? '1 transaction to sort' : `${unsorted} transactions to sort`,
                              detail: 'Their category is missing.',
                              action: 'Sort',
                              onAction: () => router.push('/preview/transactions?filter=unsorted'),
                          },
                      ]
                    : []),
                ...budgets
                    .filter(({ planned, spent }) => spent > planned)
                    .map(({ name, planned, spent }) => ({
                        id: name,
                        icon: TriangleAlertIcon,
                        tone: 'negative' as const,
                        title: `${name} is over its budget`,
                        detail: `${formatMoney(spent - planned, { locale: 'en-GB', currency: 'EUR' })} more than planned.`,
                        action: 'See the expenses',
                        onAction: () => router.push(`/preview/transactions?search=${encodeURIComponent(name)}`),
                    })),
            ],
            budgets,
            payments: PAYMENTS,
        };
    };

    return (
        <Context
            value={{
                entries,
                unsorted,
                accounts: ACCOUNTS.map(({ name, cents }) => ({
                    name,
                    cents:
                        cents +
                        total(entries.filter(({ id, account }) => id.startsWith('added') && account === name)),
                })),
                settings,
                setSettings,
                dashboardOf,
                add: (entry) =>
                    setEntries((all) =>
                        [{ ...entry, id: `added-${all.length}` }, ...all].sort((a, b) => b.date.localeCompare(a.date)),
                    ),
                sort: (id, category) =>
                    setEntries((all) => all.map((entry) => (entry.id === id ? { ...entry, category } : entry))),
            }}
        >
            {children}
        </Context>
    );
}
