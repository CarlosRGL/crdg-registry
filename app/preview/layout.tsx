import type { Metadata, Viewport } from 'next';
import { PreviewFrame } from '@/components/preview/frame';

// Shown inside the documentation, which is what search engines should list.
export const metadata: Metadata = { robots: { index: false } };

// The app shell keeps its content out of the notch and of the home indicator by itself.
export const viewport: Viewport = { viewportFit: 'cover' };

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
    return <PreviewFrame>{children}</PreviewFrame>;
}
