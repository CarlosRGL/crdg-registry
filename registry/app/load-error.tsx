'use client';

import { CloudOff, RotateCw } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { EmptyState } from '@/components/crdg/empty-state';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** What is shown when a page or a list could not be read, with a way to ask again. */
export function LoadError({
    title,
    description,
    retryLabel,
    onRetry,
    retrying = false,
    bare,
    className,
}: {
    /** What is missing: "The shopping list could not be loaded." */
    title: string;
    /** What to do about it: "Check your connection, then try again." */
    description?: ReactNode;
    retryLabel: string;
    /** Return a promise that resolves once the answer is in, good or bad. */
    onRetry: () => unknown;
    /** For a router whose reload returns nothing: true while it runs. */
    retrying?: boolean;
    bare?: boolean;
    className?: string;
}) {
    const [waiting, setWaiting] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const busy = waiting || retrying;

    const retry = async () => {
        if (busy) {
            return;
        }

        setWaiting(true);

        try {
            await onRetry();
        } finally {
            setWaiting(false);
            setAttempts((count) => count + 1);
        }
    };

    return (
        <EmptyState
            role="alert"
            icon={CloudOff}
            // A new key replaces the sentence, so that a screen reader says it
            // again when the new attempt fails too.
            title={<span key={attempts}>{title}</span>}
            description={description}
            bare={bare}
            className={className}
            action={
                <Button
                    type="button"
                    variant="outline"
                    // `disabled` would take the keyboard focus away.
                    aria-disabled={busy}
                    // A finger needs 44 px, whatever the size drawn.
                    className="relative aria-disabled:pointer-events-none aria-disabled:opacity-50 pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
                    onClick={() => void retry()}
                >
                    {/* The icon turns in place: the button keeps its width. */}
                    <RotateCw
                        aria-hidden
                        data-icon="inline-start"
                        className={cn(
                            busy && 'animate-spin motion-reduce:animate-none',
                        )}
                    />
                    {retryLabel}
                </Button>
            }
        />
    );
}
