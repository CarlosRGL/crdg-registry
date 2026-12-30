import { ChevronDownIcon } from 'lucide-react';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export type FieldProps = {
    id: string;
    'aria-invalid'?: true;
    'aria-describedby'?: string;
};

/**
 * A field with its name, a hint and what is wrong with it. The three are linked
 * to the field, so a screen reader says them when the focus gets there.
 */
export function FormField({
    label,
    hint,
    error,
    className,
    children,
}: {
    label: ReactNode;
    /** How to fill it. It stays while the error shows. */
    hint?: ReactNode;
    /** What to correct, in one sentence. */
    error?: string;
    className?: string;
    /** The field: `{(field) => <Input {...field} name="email" />}`. */
    children: (field: FieldProps) => ReactNode;
}) {
    const id = useId();
    const described = [hint && `${id}-hint`, error && `${id}-error`]
        .filter(Boolean)
        .join(' ');

    return (
        <div
            data-slot="form-field"
            className={cn(
                'flex min-w-0 flex-col gap-1 text-sm [overflow-wrap:anywhere]',
                className,
            )}
        >
            <Label htmlFor={id} className="leading-5">
                {label}
            </Label>
            {children({
                id,
                'aria-invalid': error ? true : undefined,
                'aria-describedby': described || undefined,
            })}
            {hint && (
                <p id={`${id}-hint`} className="text-muted-foreground">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} className="text-negative">
                    {error}
                </p>
            )}
        </div>
    );
}

/** The list of the browser, drawn like your `Input`. A phone opens its own wheel. */
export function NativeSelect({
    className,
    children,
    ...props
}: ComponentProps<'select'>) {
    return (
        <span className="relative flex">
            <select
                className={cn(
                    // 16 px on phones: iOS zooms on a smaller field, and stays zoomed.
                    'h-[var(--spacing-control-md,2.25rem)] w-full min-w-0 cursor-pointer appearance-none truncate rounded-md border border-input bg-transparent ps-2.5 pe-8 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:*:bg-popover dark:aria-invalid:ring-destructive/40',
                    className,
                )}
                {...props}
            >
                {children}
            </select>
            <ChevronDownIcon
                aria-hidden
                className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
        </span>
    );
}
