'use client';

import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

/** What the examples need once for the whole site: tooltips and toasts. The templates need none. */
export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <TooltipProvider>
            {children}
            <Toaster />
        </TooltipProvider>
    );
}
