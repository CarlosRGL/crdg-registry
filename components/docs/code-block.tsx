import { highlight } from '@/lib/highlight';
import { cn } from '@/lib/utils';
import { CopyButton } from './copy-button';

export async function CodeBlock({
    code,
    lang = 'tsx',
    title,
    className,
}: {
    code: string;
    lang?: string;
    title?: string;
    className?: string;
}) {
    const html = await highlight(code.trimEnd(), lang);

    return (
        <figure className={cn('overflow-hidden rounded-lg border bg-surface-2', className)}>
            <div className="flex items-center justify-between gap-3 border-b py-1 pr-1 pl-3">
                <figcaption className="min-w-0 font-mono text-xs [overflow-wrap:anywhere] text-muted-foreground">
                    {title ?? lang}
                </figcaption>
                <CopyButton value={code} label={`Copy ${title ?? 'the code'}`} />
            </div>
            <div
                // The code takes the keyboard focus, so the arrows scroll it. The ring goes around the whole block.
                className="max-h-[32rem] overflow-auto overscroll-x-contain rounded-b-lg p-3 font-mono text-meta leading-5 -outline-offset-2 outline-ring has-focus-visible:outline-2 [&_pre]:outline-none"
                dangerouslySetInnerHTML={{ __html: html }}
            />
        </figure>
    );
}

/** Copyable one-line command : `npx shadcn add @crdg/...`. */
export function Command({ value }: { value: string }) {
    return (
        <div className="flex items-center justify-between gap-2 rounded-lg border bg-surface-2 py-1 pr-1 pl-3 font-mono text-meta">
            <code className="min-w-0 [overflow-wrap:anywhere]">
                <span className="text-muted-foreground select-none">$ </span>
                {value}
            </code>
            <CopyButton value={value} label="Copy the command" />
        </div>
    );
}
