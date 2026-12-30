'use client';

import { useState } from 'react';
import { SpendingDots } from '@/components/crdg/spending-dots';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const LABELS = {
    summary: 'Spending per day. The highest: :amount, :date.',
    lastSevenDays: 'Last 7 days',
    sinceFirst: 'Since the 1st',
    highestWeek: 'Highest week',
    dot: '1 dot = :amount',
    over: 'over :amount',
};

/** Cents spent each day, the 1st first. The rent leaves on the 5th. */
const SPENT: Record<string, number[]> = {
    '2026-11': [
        3240, 0, 1890, 5420, 78000, 2310, 7650, 4480, 0, 2150, 990, 6120, 3370, 9840, 5260, 1740, 0, 4390, 2880, 3610,
        11200, 8350, 0, 2490, 5130, 1280, 6940, 7710, 3080, 0,
    ],
    '2026-12': [
        2760, 4150, 0, 6380, 78000, 5290, 1960, 3420, 0, 7140, 2250, 8870, 4630, 1510, 0, 5840, 3190, 9460, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0,
    ],
};

export default function SpendingDotsExample() {
    const [month, setMonth] = useState('2026-12');

    return (
        <div className="flex w-full max-w-md flex-col items-start gap-10">
            <ToggleGroup
                variant="segmented"
                size="sm"
                aria-label="Month"
                value={[month]}
                onValueChange={(next) => next[0] && setMonth(next[0])}
            >
                <ToggleGroupItem value="2026-11">November</ToggleGroupItem>
                <ToggleGroupItem value="2026-12">December</ToggleGroupItem>
            </ToggleGroup>
            <SpendingDots
                month={month}
                days={SPENT[month]}
                today="2026-12-18"
                locale="en-GB"
                currency="EUR"
                labels={LABELS}
                className="w-full"
            />
        </div>
    );
}
