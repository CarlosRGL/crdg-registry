'use client';

import { useState } from 'react';
import { Settings } from '@/components/templates/settings';
import type { SettingsValues } from '@/components/templates/settings';

export default function SettingsPage() {
    const [values, setValues] = useState<SettingsValues>({
        name: 'Alex Martin',
        email: 'alex@example.com',
        locale: 'en-GB',
        currency: 'EUR',
        alerts: { budget: true, week: false, device: true },
    });

    return (
        <Settings
            values={values}
            onSave={async (next) => {
                if (!next.email.includes('@')) {
                    return { email: 'Write your email address, such as alex@example.com.' };
                }

                setValues(next);
            }}
            onDelete={async () => window.location.assign('/')}
            onRetry={async () => window.location.reload()}
        />
    );
}
