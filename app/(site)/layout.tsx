import { Providers } from '@/components/docs/providers';
import { SiteHeader } from '@/components/docs/site-header';
import { SiteNav } from '@/components/docs/site-nav';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return (
        <Providers>
            {/* What takes the keyboard focus stops under the header, not behind it. */}
            <div className="min-h-dvh text-sm [html:has(&)]:scroll-pt-[calc(var(--spacing-topbar)+1rem)]">
                <a
                    href="#content"
                    className="sr-only z-50 rounded-lg bg-primary px-3 py-2 font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-3"
                >
                    Skip to content
                </a>
                <SiteHeader />
                <div className="mx-auto flex max-w-screen-2xl">
                    <div className="sticky top-topbar hidden h-[calc(100dvh-var(--spacing-topbar))] w-60 shrink-0 overflow-y-auto overscroll-contain border-r px-3 py-6 md:block">
                        <SiteNav />
                    </div>
                    {/* Named, because the previews have a main part of their own. */}
                    <main
                        id="content"
                        tabIndex={-1}
                        aria-label="Documentation"
                        className="min-w-0 flex-1 px-4 py-8 wrap-break-word outline-none sm:px-8 lg:px-12"
                    >
                        {children}
                    </main>
                </div>
            </div>
        </Providers>
    );
}
