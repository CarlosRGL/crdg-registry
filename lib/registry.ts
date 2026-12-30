import loniar from '@/registry.json';
import app from '@/registry/app/registry.json';

export type RegistryFile = { path: string; type: string; target?: string };

export type RegistryItem = {
    name: string;
    type: string;
    title?: string;
    description?: string;
    /** Shown by the CLI after the installation. */
    docs?: string;
    dependencies?: string[];
    registryDependencies?: string[];
    files?: RegistryFile[];
};

export type Category = { slug: string; label: string; items: RegistryItem[] };

/** In registry/app/registry.json, paths start from that folder: `shadcn build` reads them that way. */
const appItems = (app.items as RegistryItem[]).map((item) => ({
    ...item,
    files: item.files?.map((file) => ({ ...file, path: `registry/app/${file.path}` })),
}));

const loniarItems = loniar.items as RegistryItem[];

export const items: RegistryItem[] = [...appItems, ...loniarItems];

const ofType = (type: string) => loniarItems.filter((item) => item.type === type);

export const categories: Category[] = [
    { slug: 'app', label: 'App components', items: appItems },
    { slug: 'theme', label: 'Loniar theme', items: ofType('registry:theme') },
    { slug: 'ui', label: 'Components', items: ofType('registry:ui') },
    { slug: 'states', label: 'States', items: ofType('registry:component') },
    { slug: 'hooks', label: 'Hooks', items: ofType('registry:hook') },
];

export function getItem(name: string): RegistryItem | undefined {
    return items.find((item) => item.name === name);
}

export function categoryOf(item: RegistryItem): Category {
    return categories.find((category) => category.items.includes(item))!;
}

/** "dropdown-menu" → "Dropdown menu" when the item has no title. */
export function titleOf(item: RegistryItem): string {
    if (item.title) {
        return item.title;
    }
    const words = item.name.replace(/-/g, ' ');
    return words.charAt(0).toUpperCase() + words.slice(1);
}
