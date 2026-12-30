import type { SettingsValues } from '@/components/templates/settings';
import type { Transaction } from '@/components/templates/transactions';

/** A made-up household, the same at every visit. */
export const TODAY = '2026-12-30';
export const FIRST_MONTH = '2026-10';

const JOINT = 'Joint account';
const CASH = 'Cash';

/** Payee, category, days of the month, cents on each of them. */
const HABITS: [payee: string, category: string, account: string, days: number[], cents: number[]][] = [
    ['Rent', 'Home', JOINT, [5], [-95000]],
    ['Electricity', 'Home', JOINT, [8], [-8400]],
    ['Internet and phones', 'Home', JOINT, [12], [-6597]],
    ['Supermarket', 'Groceries', JOINT, [2, 6, 12, 16, 20, 23, 28], [-6240, -4215, -7380, -3890, -8420, -5735, -2980]],
    ['Bakery', 'Groceries', CASH, [1, 4, 7, 10, 13, 15, 18, 21, 25, 29], [-420, -680, -310, -550, -720, -380, -460, -890, -640, -430]],
    ['Market', 'Groceries', CASH, [5, 12, 19, 26], [-2350, -1980, -2740, -2160]],
    ['Fuel station', 'Car', JOINT, [10, 22], [-6210, -5890]],
    ['School canteen', 'Children', JOINT, [3], [-4860]],
    ['Swimming club', 'Children', JOINT, [15], [-3200]],
    ['Pharmacy', 'Health', JOINT, [9, 21], [-1420, -2380]],
    ['Pizzeria', 'Restaurants', JOINT, [6, 18, 27], [-4250, -3890, -6510]],
    ['Cinema', 'Leisure', JOINT, [13], [-2850]],
    ['Bookshop', 'Leisure', JOINT, [17, 24], [-1990, -3450]],
    ['Salary', 'Income', JOINT, [1, 28], [198000, 245000]],
];

const UNSORTED: Transaction[] = [
    { id: 'new-1', date: '2026-12-30', payee: 'Card payment 4821', account: JOINT, cents: -2490 },
    { id: 'new-2', date: '2026-12-29', payee: 'Transfer from Julie', account: JOINT, cents: 3500 },
    { id: 'new-3', date: '2026-12-27', payee: 'Online order', account: JOINT, cents: -4875 },
];

const month = (value: string, seed: number): Transaction[] =>
    HABITS.flatMap(([payee, category, account, days, cents]) =>
        days.map((day, index) => {
            const date = `${value}-${String(day).padStart(2, '0')}`;
            // Rent and salaries never move; the rest varies a little from one month to the next.
            const varies = Math.abs(cents[index]) < 9000 ? 1 + (((seed * 7 + day * 13) % 11) - 5) / 50 : 1;

            return { id: `${date}-${payee}`, date, payee, category, account, cents: Math.round(cents[index] * varies) };
        }),
    );

export const ENTRIES = [
    ...UNSORTED,
    ...month('2026-12', 3),
    ...month('2026-11', 5),
    ...month('2026-10', 1),
].sort((a, b) => b.date.localeCompare(a.date));

export const ACCOUNTS = [
    { name: JOINT, cents: 437958 },
    { name: 'Savings account', cents: 690000 },
    { name: CASH, cents: 22528 },
];

export const PLANNED: [category: string, cents: number][] = [
    ['Home', 115000],
    ['Groceries', 62000],
    ['Car', 18000],
    ['Restaurants', 12000],
    ['Children', 14000],
    ['Leisure', 9000],
    ['Health', 5000],
];

export const CATEGORIES = [...PLANNED.map(([category]) => category), 'Income'];

export const PAYMENTS = [
    { id: 'insurance', name: 'Car insurance', date: '2027-01-02', cents: 9286 },
    { id: 'canteen', name: 'School canteen', date: '2027-01-03', cents: 4860 },
    { id: 'rent', name: 'Rent', date: '2027-01-05', cents: 95000 },
    { id: 'electricity', name: 'Electricity', date: '2027-01-08', cents: 8400 },
];

export const SETTINGS: SettingsValues = {
    name: 'Alex Martin',
    email: 'alex@example.com',
    locale: 'en-GB',
    currency: 'EUR',
    alerts: { budget: true, week: false, device: true },
};
