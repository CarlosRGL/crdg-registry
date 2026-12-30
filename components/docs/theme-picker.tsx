'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { themes, titleOf } from '@/lib/registry';

/** "loniar-theme" gives `data-theme="loniar"`. */
const OPTIONS = themes.map((item) => ({ id: item.name.replace('-theme', ''), label: titleOf(item) }));

const read = () => document.documentElement.dataset.theme ?? OPTIONS[0].id;

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });

    return () => observer.disconnect();
}

/** Shows the whole site, previews included, in one theme or the other. */
export function ThemePicker() {
    const theme = useSyncExternalStore(subscribe, read, () => OPTIONS[0].id);

    return (
        <span className="relative flex">
            <select
                aria-label="Theme"
                value={theme}
                onChange={(event) => {
                    localStorage.setItem('theme', event.target.value);
                    // The script of the page (app/layout.tsx) applies it, as in the previews.
                    window.dispatchEvent(new Event('storage'));
                }}
                className="h-8 cursor-pointer appearance-none rounded-md bg-transparent pr-7 pl-2.5 text-(length:--text-meta) font-medium outline-ring transition-colors hover:bg-accent focus-visible:outline-2 dark:*:bg-popover pointer-coarse:h-11"
            >
                {OPTIONS.map(({ id, label }) => (
                    <option key={id} value={id}>
                        {label}
                    </option>
                ))}
            </select>
            <ChevronDownIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-muted-foreground"
            />
        </span>
    );
}
