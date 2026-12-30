"""Copies the vernalis-rdv components into registry/ and declares them in registry.json."""
import json, re, sys, shutil
from pathlib import Path

SRC = Path(sys.argv[1])  # resources/js de vernalis-rdv
OUT = Path('registry/crdg')
shutil.rmtree(OUT, ignore_errors=True)
NPM = ['@base-ui/react', 'class-variance-authority', 'lucide-react', 'sonner', 'input-otp']

registry = json.load(open('registry.json'))
theme = next(i for i in registry['items'] if i['name'] == 'loniar-theme')

def portable(code):
    # The project imports `cn` from the "cn" npm package; the registry uses the shadcn utility instead.
    code = re.sub(r'''from ["']cn["']''', 'from "@/lib/utils"', code)
    # tailwind-merge only knows Tailwind's own scales: it takes `text-meta` for a color and drops the real one,
    # and keeps `h-control-md` next to the `h-10` of a caller. Naming the variable fixes both, with nothing to
    # configure in the consumer project.
    code = re.sub(r'(?<![\w-])text-meta(?![\w-])', 'text-(length:--text-meta)', code)
    return re.sub(r'(?<![\w-])(h|size|min-w)-(control-(?:xs|sm|md|lg))(?![\w-])', r'\1-(--spacing-\2)', code)

# Long content scrolls inside the popup instead of leaving the screen. Vernalis adds these classes at each call.
PATCHES = {
    'dialog': [
        ('z-50 grid w-full max-w-[calc(100%-2rem)]', 'z-50 grid max-h-[90dvh] w-full max-w-[calc(100%-2rem)]'),
        ('gap-4 rounded-xl bg-popover p-5', 'gap-4 overflow-y-auto overscroll-contain rounded-xl bg-popover p-5'),
    ],
    'alert-dialog': [
        ('z-50 grid w-full -translate-x-1/2', 'z-50 grid max-h-[90dvh] w-full -translate-x-1/2'),
        ('gap-4 rounded-xl bg-popover p-5', 'gap-4 overflow-y-auto overscroll-contain rounded-xl bg-popover p-5'),
    ],
    'sheet': [
        ('flex flex-col gap-4 bg-popover', 'flex flex-col gap-4 overflow-y-auto overscroll-contain bg-popover'),
        ('data-[side=bottom]:h-auto', 'data-[side=bottom]:h-auto data-[side=bottom]:max-h-[90dvh]'),
        ('data-[side=top]:h-auto', 'data-[side=top]:h-auto data-[side=top]:max-h-[90dvh]'),
    ],
}

def patched(name, code):
    for old, new in PATCHES.get(name, []):
        assert code.count(old) == 1, f'{name}: "{old}" found {code.count(old)} times, expected 1'
        code = code.replace(old, new)
    return code

# Variables every shadcn project already has. The others only exist in loniar, so each component declares the ones
# it uses: installed without the theme, it still gets its heights and status colors. The CLI adds what is missing
# and leaves the values the project already defines.
STANDARD = re.compile(
    r'(color-)?(background|foreground|(card|popover|primary|secondary|muted|accent)(-foreground)?|destructive|border|input|ring|chart-\d|sidebar(-[\w-]+)?)'
    r'|radius(-\w+)?|font-\w+|shadow-(2xs|xs|sm|md|lg|xl)|text-(xs|sm|base|lg|xl|2xl)(--line-height)?')
UTILITIES = {
    'color': r'(?:bg|text|border|ring|outline|fill|stroke|from|via|to|shadow|divide|decoration|caret|accent|placeholder)(?:-[trblxyse])?',
    'spacing': r'(?:h|w|size|(?:min|max)-[hw]|[pm][xytrbl]?|gap(?:-[xy])?|top|right|bottom|left|inset(?:-[xy])?|basis)',
    'text': 'text', 'shadow': 'shadow', 'ease': 'ease',
}

def mentions(name, code):
    return re.search(rf'--{re.escape(name)}(?![\w-])', code)

def own_vars(code):
    values = theme['cssVars']
    def used(key):
        kind, _, rest = key.partition('-')
        rest = rest.removesuffix('--line-height')
        return mentions(key, code) or re.search(rf'(?<![\w-]){UTILITIES[kind]}-{re.escape(rest)}(?![\w-])', code)
    kept = {k: v for k, v in values['theme'].items() if not STANDARD.fullmatch(k) and used(k)}
    names, text = set(), code + ' '.join(kept.values())
    while found := {k for k in values['light'] if k not in names and not STANDARD.fullmatch(k) and mentions(k, text)}:
        names |= found
        text = ' '.join(values[mode].get(k, '') for mode in ('light', 'dark') for k in found)
    out = {'theme': kept, **{mode: {k: v for k, v in values[mode].items() if k in names} for mode in ('light', 'dark')}}
    return {mode: entries for mode, entries in out.items() if entries}

# Vernalis (Inertia, no RSC) strips "use client"; registry consumers may be Next App Router projects.
CLIENT = re.compile(r'''\buse[A-Z]\w*(<[^>]*>)?\(|createContext|from ["']@base-ui/react/(?!merge-props["'])[\w-]+["']|from ["'](sonner|input-otp)["']''')

def client(code):
    if not CLIENT.search(code) or re.match(r'''["']use client["']''', code):
        return code
    return ("'use client';\n\n" if "from '" in code else '"use client"\n\n') + code

def item(name, kind, rel, target, code):
    if kind in ('registry:ui', 'registry:component'):
        code = client(code)
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(code)
    deps = sorted({p for p in NPM if re.search(r'''from ["']%s(/[\w-]+)*["']''' % re.escape(p), code)})
    # `utils` is not declared: every shadcn project has one, and the CLI would offer to overwrite it.
    reg = {'@crdg/' + m for m in re.findall(r'''from ["']@/components/ui/([\w-]+)["']''', code)}
    reg |= {'@crdg/' + m for m in re.findall(r'''from ["']@/hooks/([\w-]+)["']''', code)}
    reg |= {'@crdg/' + m for m in re.findall(r'''from ["']\./([\w-]+)["']''', code)}
    f = {'path': str(path), 'type': kind}
    if target:
        f['target'] = target
    out = {'name': name, 'type': kind, 'dependencies': deps, 'registryDependencies': sorted(reg)}
    if css_vars := own_vars(code):
        out['cssVars'] = css_vars
    return out | {'files': [f]}

items = []
for p in sorted((SRC / 'components/ui').glob('*.tsx')):
    code = patched(p.stem, portable(p.read_text()))
    if p.stem == 'sonner':
        # Les messages flash d'Inertia passent par @crdg/inertia-toasts, hors du composant.
        code = code.replace('import { useFlashToast } from "@/hooks/use-flash-toast"\n', '')
        code = re.sub(r'\n  // 🔴 Seul point.*?useFlashToast\(\)\n', '', code, flags=re.S)
    items.append(item(p.stem, 'registry:ui', f'ui/{p.name}', None, code))

for p in sorted((SRC / 'components/states').glob('*.tsx')):
    code = portable(p.read_text())
    if p.stem == 'offline-banner':
        # The registry keeps the banner only: the Inertia network-error toast lives in use-inertia-toasts.
        code = code.replace("import { router } from '@inertiajs/react';\n", '').replace("import { toast } from 'sonner';\n", '')
        code = code.replace('import { useEffect, useSyncExternalStore }', 'import { useSyncExternalStore }')
        code, n = re.subn(r'\n    useEffect\(\(\) => \{\n.*?\n    \}, \[\]\);\n', '', code, flags=re.S)
        assert n == 1, 'offline-banner: Inertia effect not found'
        code = re.sub(r'/\*\*.*?\*/', '/** Bandeau hors ligne : suit `navigator.onLine`. */', code, count=1, flags=re.S)
    if '@inertiajs/' in code:
        print('skipped, needs Inertia:', p.name)
        continue
    # `@components` follows the project's alias: `resources/js/components` in a Laravel app.
    items.append(item(p.stem, 'registry:component', f'states/{p.name}', f'@components/states/{p.name}', code))

for name in ['use-mobile', 'use-appearance']:
    p = next((SRC / 'hooks').glob(name + '.ts*'))
    items.append(item(name, 'registry:hook', f'hooks/{p.name}', None, portable(p.read_text())))

inertia = '''import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

type FlashToast = {
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
};

/**
 * À appeler une fois sous le <Toaster /> : transforme le flash `toast` de Laravel
 * (`Inertia::flash('toast', [...])`) en toast, et signale les requêtes qui n'aboutissent pas.
 */
export function useInertiaToasts(): void {
    useEffect(() => {
        let lastMethod = 'get';
        const stopFlash = router.on('flash', (event) => {
            const data = (event as CustomEvent).detail?.flash?.toast as FlashToast | undefined;

            if (data) {
                toast[data.type](data.message);
            }
        });
        const stopTracking = router.on('start', (event) => {
            lastMethod = event.detail.visit.method;
        });
        const stopListening = router.on('networkError', (event) => {
            event.preventDefault();
            toast.error(
                lastMethod === 'get'
                    ? "La page n'a pas pu être chargée."
                    : "Vos modifications n'ont pas pu être enregistrées.",
                { description: 'Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez.' },
            );
        });

        return () => {
            stopFlash();
            stopTracking();
            stopListening();
        };
    }, []);
}
'''
it = item('use-inertia-toasts', 'registry:hook', 'hooks/use-inertia-toasts.ts', None, inertia)
it['dependencies'] = ['@inertiajs/react', 'sonner']
it['registryDependencies'] = ['@crdg/sonner']
items.append(it)

# The CLI only replaces the project's colors when the requested item is itself a theme.
bundle = {'name': 'loniar', 'type': 'registry:theme', 'title': 'Loniar (theme + components)',
          'registryDependencies': ['@crdg/loniar-theme'] + ['@crdg/' + i['name'] for i in items if i['name'] != 'use-inertia-toasts']}
registry['items'] = [theme, bundle] + items
json.dump(registry, open('registry.json', 'w'), ensure_ascii=False, indent=2)
print(len(items), 'items')
