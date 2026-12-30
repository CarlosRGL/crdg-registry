'use client';

import { useState } from 'react';
import { Money } from '@/components/crdg/money';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { evaluateMoney } from '@/lib/crdg/money';

const LANGUAGES = [
    ['en-GB', 'English'],
    ['fr-FR', 'French'],
    ['es-ES', 'Spanish'],
];

const TRANSACTIONS = [
    { name: 'Salary', cents: 245_000 },
    { name: 'Rent', cents: -78_000 },
    { name: 'Groceries', cents: -8_640 },
    { name: 'Refund', cents: 1_250 },
];

export default function MoneyExample() {
    const [locale, setLocale] = useState('en-GB');
    const [typed, setTyped] = useState('650+20,50');
    const format = { locale, currency: 'EUR' };
    const sum = evaluateMoney(typed);

    return (
        <div className="flex w-full max-w-xs flex-col gap-6">
            <ToggleGroup
                variant="segmented"
                size="sm"
                aria-label="Language"
                value={[locale]}
                onValueChange={(next) => next[0] && setLocale(next[0])}
            >
                {LANGUAGES.map(([tag, name]) => (
                    <ToggleGroupItem key={tag} value={tag}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <ul className="flex flex-col gap-2">
                {TRANSACTIONS.map(({ name, cents }) => (
                    <li key={name} className="flex justify-between gap-4">
                        {name} <Money cents={cents} positive {...format} />
                    </li>
                ))}
            </ul>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="amount">Amount or sum</Label>
                <Input
                    id="amount"
                    inputMode="decimal"
                    value={typed}
                    onChange={(event) => setTyped(event.target.value)}
                />
                <output htmlFor="amount" className="text-muted-foreground">
                    {sum === null ? 'Not an amount' : <Money cents={sum} {...format} />}
                </output>
            </div>
        </div>
    );
}
