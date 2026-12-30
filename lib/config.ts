/**
 * Public site URL. The registry is served under `${SITE_URL}/r/{name}.json`.
 * Override with NEXT_PUBLIC_REGISTRY_URL (on Vercel: a project environment variable).
 * The first address, crdg-registry.vercel.app, answers too: projects have it in their components.json.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_REGISTRY_URL ?? 'https://ui.carlosrgl.com').replace(/\/$/, '');

export const REGISTRY_URL = `${SITE_URL}/r/{name}.json`;

export const REPOSITORY_URL = 'https://github.com/CarlosRGL/crdg-registry';

/** My own site. Its home page opens in the language of the reader. */
export const AUTHOR_URL = 'https://www.carlosrgl.com';
