'use client';

import { useState } from 'react';
import { AddTransaction } from '@/components/templates/add-transaction';
import { Transactions } from '@/components/templates/transactions';
import type { Transaction } from '@/components/templates/transactions';

const CATEGORIES = ['Groceries', 'Home', 'Restaurants'];

/** The most recent first. Amounts are in cents, negative for money out. */
const TRANSACTIONS: Transaction[] = [
    { id: '3', date: '2026-12-30', payee: 'Card payment 4821', account: 'Joint account', cents: -2490 },
    { id: '2', date: '2026-12-28', payee: 'Supermarket', account: 'Joint account', category: 'Groceries', cents: -2682 },
    { id: '1', date: '2026-12-28', payee: 'Salary', account: 'Joint account', category: 'Income', cents: 245000 },
];

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState(TRANSACTIONS);
    const [adding, setAdding] = useState(false);

    return (
        <>
            <Transactions
                transactions={transactions}
                categories={CATEGORIES}
                today="2026-12-30"
                onSort={(id, category) =>
                    setTransactions((all) => all.map((one) => (one.id === id ? { ...one, category } : one)))
                }
                onAdd={() => setAdding(true)}
                onRetry={async () => window.location.reload()}
            />
            <AddTransaction
                open={adding}
                today="2026-12-30"
                categories={CATEGORIES}
                accounts={['Joint account', 'Cash']}
                onClose={() => setAdding(false)}
                onAdd={async (transaction) =>
                    setTransactions((all) =>
                        [{ ...transaction, id: crypto.randomUUID() }, ...all].sort((a, b) =>
                            b.date.localeCompare(a.date),
                        ),
                    )
                }
            />
        </>
    );
}
