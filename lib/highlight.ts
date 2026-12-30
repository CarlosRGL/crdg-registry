import 'server-only';
import { codeToHtml } from 'shiki';

export function highlight(code: string, lang = 'tsx'): Promise<string> {
    return codeToHtml(code, {
        lang,
        themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' },
        defaultColor: 'light',
    });
}
