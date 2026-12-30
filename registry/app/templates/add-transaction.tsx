'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { FormField, NativeSelect } from '@/components/crdg/form-field';
import { Modal } from '@/components/crdg/modal';
import { StableLabel } from '@/components/crdg/stable-label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { evaluateMoney, formatMoney } from '@/lib/crdg/money';

/** The language and the currency of your app. */
const FORMAT = { locale: 'en-GB', currency: 'EUR' };

export type NewTransaction = {
    date: string;
    payee: string;
    account: string;
    /** Nothing when it is left for later. */
    category?: string;
    /** Cents, negative for money out. */
    cents: number;
};

type Props = {
    /** `2026-12-30` */
    today: string;
    categories: string[];
    accounts: string[];
    onClose: () => void;
    /** Rejects when it could not be saved: the window stays open, filled. */
    onAdd: (transaction: NewTransaction) => Promise<unknown>;
};

export function AddTransaction({ open, ...form }: Props & { open: boolean }) {
    return (
        <Modal open={open} onClose={form.onClose} title="Add a transaction">
            <Form {...form} />
        </Modal>
    );
}

function Form({ today, categories, accounts, onClose, onAdd }: Props) {
    const [amount, setAmount] = useState('');
    const [errors, setErrors] = useState<{ amount?: string; payee?: string }>(
        {},
    );
    const [status, setStatus] = useState<'ready' | 'saving' | 'failed'>(
        'ready',
    );
    const cents = evaluateMoney(amount);
    const isSum = /\d\s*[+-]/.test(amount);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (status === 'saving') {
            return;
        }

        const form = event.currentTarget;
        const { direction, payee, category, account, date } =
            Object.fromEntries(new FormData(form)) as Record<string, string>;
        const missing = {
            ...(!cents || cents < 0
                ? { amount: 'Write an amount above zero, such as 12.50.' }
                : {}),
            ...(!payee.trim() && { payee: 'Write a name.' }),
        };
        const [first] = Object.keys(missing);
        setErrors(missing);

        if (!cents || first) {
            form.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
            return;
        }

        setStatus('saving');

        try {
            await onAdd({
                date: date || today,
                payee: payee.trim(),
                account,
                category: category || undefined,
                cents: direction === 'in' ? cents : -cents,
            });
            onClose();
        } catch {
            setStatus('failed');
        }
    };

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <fieldset className="flex rounded-lg bg-muted p-0.5">
                <legend className="sr-only">Direction</legend>
                {[
                    ['out', 'Money out'],
                    ['in', 'Money in'],
                ].map(([value, label]) => (
                    <label
                        key={value}
                        className="relative flex h-8 flex-1 cursor-pointer touch-manipulation items-center justify-center rounded-md font-medium text-muted-foreground outline-current transition-colors select-none has-checked:bg-background has-checked:text-foreground has-checked:shadow-xs has-focus-visible:outline-2 dark:has-checked:bg-foreground/12 forced-colors:has-checked:underline pointer-coarse:h-10"
                    >
                        <input
                            type="radio"
                            name="direction"
                            value={value}
                            defaultChecked={value === 'out'}
                            className="absolute inset-0 cursor-pointer opacity-0"
                        />
                        {label}
                    </label>
                ))}
            </fieldset>
            <FormField
                label="Amount"
                hint={
                    isSum && cents ? (
                        `Adds up to ${formatMoney(cents, FORMAT)}.`
                    ) : (
                        // The keypad of a phone has no plus sign.
                        <span className="pointer-coarse:hidden">
                            A sum works too: 12.50 + 3.
                        </span>
                    )
                }
                error={errors.amount}
            >
                {(field) => (
                    <Input
                        {...field}
                        name="amount"
                        data-autofocus
                        inputMode="decimal"
                        autoComplete="off"
                        className="tabular-nums pointer-coarse:h-11"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                    />
                )}
            </FormField>
            <FormField label="Name" error={errors.payee}>
                {(field) => (
                    <Input
                        {...field}
                        name="payee"
                        autoComplete="off"
                        className="pointer-coarse:h-11"
                    />
                )}
            </FormField>
            <div className="grid grid-cols-2 gap-4">
                <FormField label="Category">
                    {(field) => (
                        <NativeSelect
                            {...field}
                            name="category"
                            className="pointer-coarse:h-11"
                        >
                            <option value="">Choose later</option>
                            {categories.map((category) => (
                                <option key={category}>{category}</option>
                            ))}
                        </NativeSelect>
                    )}
                </FormField>
                <FormField label="Account">
                    {(field) => (
                        <NativeSelect
                            {...field}
                            name="account"
                            className="pointer-coarse:h-11"
                        >
                            {accounts.map((account) => (
                                <option key={account}>{account}</option>
                            ))}
                        </NativeSelect>
                    )}
                </FormField>
            </div>
            <FormField label="Date">
                {(field) => (
                    <Input
                        {...field}
                        type="date"
                        name="date"
                        defaultValue={today}
                        className="pointer-coarse:h-11"
                    />
                )}
            </FormField>
            {/* Always there, so a screen reader hears it fill. */}
            <div role="alert" className="contents">
                {status === 'failed' && (
                    <p className="text-negative">
                        The transaction could not be saved. Check your
                        connection, then try again.
                    </p>
                )}
            </div>
            <div className="mt-2 flex justify-end gap-2">
                <Button
                    type="button"
                    variant="outline"
                    className="pointer-coarse:h-11"
                    onClick={onClose}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    // Not `disabled`: the button keeps the keyboard focus.
                    aria-disabled={status === 'saving'}
                    className="aria-disabled:opacity-50 pointer-coarse:h-11"
                >
                    <StableLabel
                        labels={['Add', 'Adding…']}
                        current={status === 'saving' ? 'Adding…' : 'Add'}
                    />
                </Button>
            </div>
        </form>
    );
}
