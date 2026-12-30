'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function HomeActions() {
    return (
        <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/installation" />}>
                Install
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/docs/page-states" />}>
                Browse components
            </Button>
        </div>
    );
}
