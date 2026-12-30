'use client';

import { InboxIcon, ShoppingBasketIcon, UtensilsIcon } from 'lucide-react';
import { useState } from 'react';
import { Dashboard } from '@/components/templates/dashboard';

/** Amounts are in cents. `data` stays empty while it loads, `error` says it did not come. */
export default function OverviewPage() {
    const [month, setMonth] = useState('2026-12');

    return (
        <Dashboard
            month={month}
            today="2026-12-30"
            data={{
                days: [420, 6240, 4860, 680, 97350, 8465, 310, 8400, 1420, 6760, 0, 15957],
                before: 141200,
                tasks: [
                    {
                        id: 'sort',
                        icon: InboxIcon,
                        tone: 'warning',
                        title: '3 transactions to sort',
                        action: 'Sort',
                        onAction: () => window.location.assign('/transactions?filter=unsorted'),
                    },
                ],
                budgets: [
                    { name: 'Groceries', icon: ShoppingBasketIcon, planned: 62000, spent: 52083 },
                    { name: 'Restaurants', icon: UtensilsIcon, planned: 12000, spent: 14513 },
                ],
                payments: [{ id: 'rent', name: 'Rent', date: '2027-01-05', cents: 95000 }],
            }}
            onMonth={(step) => {
                const [year, number] = month.split('-').map(Number);
                setMonth(new Date(Date.UTC(year, number - 1 + step, 1)).toISOString().slice(0, 7));
            }}
            onAdd={() => window.location.assign('/transactions')}
            onRetry={async () => window.location.reload()}
        />
    );
}
