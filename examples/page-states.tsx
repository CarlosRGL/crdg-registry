'use client';

import { PlusIcon, ShoppingBasketIcon } from 'lucide-react';
import { EmptyState } from '@/components/crdg/empty-state';
import { LoadError } from '@/components/crdg/load-error';
import { Button } from '@/components/ui/button';

export default function PageStatesExample() {
    // Stands in for the request of your app. This one never gets through.
    const retry = () => new Promise((resolve) => setTimeout(resolve, 1500));

    return (
        <div className="grid w-full gap-4 lg:grid-cols-2">
            <EmptyState
                icon={ShoppingBasketIcon}
                title="The list is empty."
                description="Add what is missing: it is sorted by aisle."
                action={
                    <Button>
                        <PlusIcon />
                        Add an item
                    </Button>
                }
            />
            <LoadError
                title="The shopping list could not be loaded."
                description="Check your connection, then try again."
                retryLabel="Try again"
                onRetry={retry}
            />
        </div>
    );
}
