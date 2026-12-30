'use client';

import { XIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A window on a computer, a sheet at the bottom of the screen on a phone. It is
 * the `dialog` of the browser: the page behind is out of reach, Escape closes
 * it, and the focus goes back to the button that opened it.
 */
export function Modal({
    open,
    onClose,
    title,
    description,
    closeLabel = 'Close',
    className,
    children,
}: {
    open: boolean;
    /** Escape, the cross, or a click beside the window. */
    onClose: () => void;
    title: ReactNode;
    /** Read with the title when the window opens. */
    description?: ReactNode;
    closeLabel?: string;
    className?: string;
    /**
     * Starts afresh at each opening: a form comes back empty. The focus goes to
     * the field marked `data-autofocus`, or to the first one.
     */
    children: ReactNode;
}) {
    const id = useId();
    const dialog = useRef<HTMLDialogElement>(null);
    const pressed = useRef<EventTarget>(null);
    // The content stays while the window leaves, and a new one comes with the next opening.
    const [content, setContent] = useState({ open: false, key: 0 });

    if (content.open !== open) {
        setContent({ open, key: content.key + (open ? 1 : 0) });
    }

    useEffect(() => {
        const element = dialog.current;

        if (!element || element.open === open) {
            return;
        }

        if (!open) {
            element.close();
            return;
        }

        const page = document.documentElement;
        const { width } = page.getBoundingClientRect();
        const isFirst = !document.querySelector('dialog[open]');

        element.showModal();
        element.querySelector<HTMLElement>('[data-autofocus]')?.focus();

        // The scrollbar goes while the page cannot scroll. Its room stays, or the page would move.
        if (isFirst) {
            const gained = page.getBoundingClientRect().width - width;
            page.style.setProperty('--scrollbar', `${gained}px`);
        }
    }, [open]);

    /** Selecting text and letting go outside is not a click beside the window. */
    const onClick = ({ target, currentTarget }: MouseEvent) => {
        if (target === currentTarget && pressed.current === currentTarget) {
            onClose();
        }
    };

    return (
        <dialog
            ref={dialog}
            data-slot="modal"
            aria-labelledby={`${id}-title`}
            aria-describedby={description ? `${id}-description` : undefined}
            onPointerDown={({ target }) => (pressed.current = target)}
            onClick={onClick}
            onClose={() => open && onClose()}
            className={cn(
                'fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-full overflow-y-auto overscroll-contain bg-popover text-sm text-popover-foreground shadow-lg outline-none md:max-w-md md:rounded-xl md:border',
                'max-md:mb-0 max-md:max-w-none max-md:rounded-t-2xl max-md:pr-[env(safe-area-inset-right)] max-md:pb-[env(safe-area-inset-bottom)] max-md:pl-[env(safe-area-inset-left)]',
                // It leaves faster than it comes. `starting` is where it comes from.
                'transition-[translate,scale,opacity,display,overlay] transition-discrete duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] open:duration-200',
                // The sheet slides, the window grows a little. With less motion, both only fade.
                'max-md:motion-safe:not-open:translate-y-full max-md:motion-safe:starting:open:translate-y-full',
                'md:motion-safe:not-open:scale-[0.99] md:motion-safe:starting:open:scale-[0.98]',
                'motion-reduce:not-open:opacity-0 md:not-open:opacity-0 motion-reduce:starting:open:opacity-0 md:starting:open:opacity-0',
                'backdrop:bg-black/40 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 not-open:backdrop:opacity-0 starting:open:backdrop:opacity-0',
                '[html:has(&[open])]:overflow-hidden [html:has(&[open])]:pe-(--scrollbar)',
                className,
            )}
        >
            {content.key > 0 && (
                <div key={content.key} className="relative p-4 md:p-6">
                    <h2
                        id={`${id}-title`}
                        className="pe-10 text-base font-semibold text-balance [overflow-wrap:anywhere]"
                    >
                        {title}
                    </h2>
                    {description && (
                        <p
                            id={`${id}-description`}
                            className="mt-1 text-pretty [overflow-wrap:anywhere] text-muted-foreground"
                        >
                            {description}
                        </p>
                    )}
                    <div className="mt-4">{children}</div>
                    {/* Last, so the focus starts on the content. */}
                    <button
                        type="button"
                        aria-label={closeLabel}
                        onClick={onClose}
                        // A finger needs 44 px, whatever the size drawn.
                        className="absolute end-1.5 top-2.5 flex size-9 touch-manipulation items-center justify-center rounded-lg text-muted-foreground outline-current transition-colors [-webkit-tap-highlight-color:transparent] after:absolute after:-inset-1 hover:text-foreground focus-visible:outline-2 active:bg-muted md:end-4 md:top-4"
                    >
                        <XIcon aria-hidden className="size-4" />
                    </button>
                </div>
            )}
        </dialog>
    );
}
