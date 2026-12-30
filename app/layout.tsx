import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/config';
import './globals.css';

export const metadata: Metadata = {
    title: { default: '@crdg shadcn registry', template: '%s · @crdg' },
    description:
        'Page templates and app components that take the colors of your shadcn project, and two themes to give it some.',
    // Two addresses serve the site: each page names its own on the main one.
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: './' },
};

// Applies the mode and the theme before hydration (same key as @crdg/use-appearance), so nothing
// flashes. Then again when the system or another window changes them, because the previews are
// windows of their own. Those changes come at once: a hundred parts fading together would flicker.
const THEME_SCRIPT = `(function(){
var h=document.documentElement,m=matchMedia('(prefers-color-scheme: dark)');
function apply(){try{var a=localStorage.getItem('appearance')||'system',d=a==='dark'||(a==='system'&&m.matches);h.classList.toggle('dark',d);h.style.colorScheme=d?'dark':'light';h.dataset.theme=localStorage.getItem('theme')==='loniar'?'loniar':'tramontane'}catch(e){}}
function change(){var s=document.createElement('style');s.textContent='*,::before,::after{transition:none!important}';document.head.append(s);apply();getComputedStyle(h).color;setTimeout(function(){s.remove()},50)}
apply();addEventListener('storage',change);m.addEventListener('change',change)
})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-theme="tramontane" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
            </head>
            <body>{children}</body>
        </html>
    );
}
