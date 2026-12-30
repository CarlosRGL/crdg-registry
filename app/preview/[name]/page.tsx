import type { Metadata } from 'next';
import { Preview } from '@/components/preview/pages';
import { getItem, templates, titleOf } from '@/lib/registry';

type Props = { params: Promise<{ name: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return templates.map(({ name }) => ({ name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const item = getItem((await params).name);

    return item ? { title: titleOf(item) } : {};
}

export default async function PreviewPage({ params }: Props) {
    return <Preview name={(await params).name} />;
}
