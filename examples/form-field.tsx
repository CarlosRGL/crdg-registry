'use client';

import { useState } from 'react';
import { FormField, NativeSelect } from '@/components/crdg/form-field';
import { Input } from '@/components/ui/input';

export default function FormFieldExample() {
    const [amount, setAmount] = useState('12,5O');
    const isWrong = !/^\d+([.,]\d{1,2})?$/.test(amount);

    return (
        <div className="flex w-full max-w-sm flex-col gap-4">
            <FormField
                label="Amount"
                hint="In euros."
                error={isWrong ? 'Write an amount, such as 12.50.' : undefined}
            >
                {(field) => (
                    <Input
                        {...field}
                        inputMode="decimal"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                    />
                )}
            </FormField>
            <FormField label="Account">
                {(field) => (
                    <NativeSelect {...field}>
                        <option>Joint account</option>
                        <option>Savings account</option>
                    </NativeSelect>
                )}
            </FormField>
        </div>
    );
}
