'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const ICON =
    'absolute inset-0 text-muted-foreground transition duration-200 ease-gr8r group-hover/button:text-foreground';
const AWAY = 'opacity-0 motion-safe:scale-25 motion-safe:blur-xs';

export function CopyButton({ value, label }: { value: string; label: string }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            toast.error('Your browser refused to copy. Select the text, then copy it.');
        }
    };

    return (
        <>
            <Button
                variant="ghost"
                size="icon-sm"
                className="relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
                aria-label={label}
                onClick={() => void copy()}
            >
                <span className="relative size-4">
                    <CopyIcon className={cn(ICON, copied && AWAY)} />
                    <CheckIcon className={cn(ICON, !copied && AWAY)} />
                </span>
            </Button>
            <span role="status" className="sr-only">
                {copied && 'Copied'}
            </span>
        </>
    );
}
