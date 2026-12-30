import { ShoppingBasketIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** The same small window in each theme: paper, ground, accent, text and control sizes. */
export function ThemeSample({ theme }: { theme: string }) {
    return (
        <div data-theme={theme} aria-hidden className="rounded-2xl border bg-sidebar p-2 text-foreground">
            <div className="rounded-lg border bg-background p-4 text-sm shadow-xs">
                <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <ShoppingBasketIcon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap justify-between gap-x-2">
                            <span className="font-medium">Groceries</span>
                            <span className="font-medium tabular-nums">€99.17 left</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                            <div className="h-full w-5/6 rounded-full bg-primary" />
                        </div>
                    </div>
                </div>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <Button tabIndex={-1} variant="outline">
                        Cancel
                    </Button>
                    <Button tabIndex={-1}>Add an expense</Button>
                </div>
            </div>
        </div>
    );
}
