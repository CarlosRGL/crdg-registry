'use client';

import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';
import { StableLabel } from '@/components/crdg/stable-label';
import { Button } from '@/components/ui/button';

const MONTHS = Array.from({ length: 12 }, (_, month) =>
    new Date(2026, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
);

export default function StableLabelExample() {
    const [month, setMonth] = useState(4);
    const [copied, setCopied] = useState(false);

    return (
        <div className="flex flex-col items-center gap-8">
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Previous month"
                    onClick={() => setMonth((month + 11) % 12)}
                >
                    <ChevronLeftIcon />
                </Button>
                <StableLabel labels={MONTHS} current={MONTHS[month]} className="font-medium" />
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Next month"
                    onClick={() => setMonth((month + 1) % 12)}
                >
                    <ChevronRightIcon />
                </Button>
            </div>
            <Button variant="outline" onClick={() => setCopied(!copied)}>
                {copied ? <CheckIcon /> : <CopyIcon />}
                <StableLabel labels={['Copy the link', 'Copied']} current={copied ? 'Copied' : 'Copy the link'} />
            </Button>
        </div>
    );
}
