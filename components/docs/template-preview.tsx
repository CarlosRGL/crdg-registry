'use client';

import { ExternalLinkIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NativeSelect } from '@/components/crdg/form-field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

const SCREENS = {
    phone: { label: 'Phone', width: 390, height: 760 },
    tablet: { label: 'Tablet', width: 820, height: 760 },
    computer: { label: 'Computer', width: 1280, height: 800 },
};

type Screen = keyof typeof SCREENS;

const STATES = { '': 'With data', empty: 'Empty', loading: 'Loading', error: 'Not loaded' };

/** The template in a window of its own, at the width of a real screen, shrunk to fit the page. */
export function TemplatePreview({ name, title, states = [] }: { name: string; title: string; states?: string[] }) {
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    const [chosen, setChosen] = useState<Screen>();
    const [state, setState] = useState('');
    // Until someone chooses, the screen that suits the page.
    const screen = chosen ?? (width > 0 && width < 640 ? 'phone' : 'computer');
    const { width: full, height } = SCREENS[screen];
    const scale = Math.min(1, width / full);
    const src = `/preview/${name}${state && `?state=${state}`}`;

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(box.current!);

        return () => observer.disconnect();
    }, []);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <ToggleGroup
                    variant="segmented"
                    size="sm"
                    aria-label="Screen"
                    className="flex-wrap"
                    value={[screen]}
                    onValueChange={(next) => next[0] && setChosen(next[0] as Screen)}
                >
                    {Object.entries(SCREENS).map(([id, { label }]) => (
                        <ToggleGroupItem key={id} value={id}>
                            {label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                {states.length > 0 && (
                    <div className="w-36">
                        <NativeSelect
                            aria-label="State"
                            value={state}
                            onChange={(event) => setState(event.target.value)}
                        >
                            {Object.entries(STATES)
                                .filter(([id]) => !id || states.includes(id))
                                .map(([id, label]) => (
                                    <option key={id} value={id}>
                                        {label}
                                    </option>
                                ))}
                        </NativeSelect>
                    </div>
                )}
                <a
                    href={src}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto flex h-8 items-center gap-1.5 rounded-md px-2 font-medium outline-ring transition-colors hover:bg-accent focus-visible:outline-2 pointer-coarse:h-11"
                >
                    Open
                    <span className="sr-only"> the preview in a new tab</span>
                    <ExternalLinkIcon aria-hidden className="size-4 text-muted-foreground" />
                </a>
            </div>
            <div ref={box} className={cn('w-full', !width && 'aspect-[390/760] sm:aspect-[1280/800]')}>
                {width > 0 && (
                    <div
                        className="mx-auto overflow-hidden rounded-xl border bg-sidebar"
                        style={{ width: full * scale, height: height * scale }}
                    >
                        <iframe
                            key={src}
                            src={src}
                            title={`Preview of ${title}`}
                            loading="lazy"
                            className="origin-top-left"
                            style={{ width: full, height, transform: `scale(${scale})` }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
