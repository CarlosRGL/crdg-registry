import type { RegistryItem } from '@/lib/registry';

const COLOR_GROUPS: { label: string; tokens: string[] }[] = [
    { label: 'Surfaces', tokens: ['background', 'card', 'popover', 'sidebar', 'surface-2', 'surface-3', 'sunken', 'muted', 'accent', 'secondary'] },
    { label: 'Text', tokens: ['foreground', 'fg-2', 'fg-3', 'fg-4', 'muted-foreground'] },
    { label: 'Accent and borders', tokens: ['primary', 'primary-soft', 'primary-line', 'ring', 'border', 'border-strong', 'input', 'divider'] },
    { label: 'Statuses', tokens: ['positive', 'negative', 'success', 'success-soft', 'warning', 'warning-soft', 'info', 'info-soft', 'destructive', 'destructive-soft'] },
    { label: 'Charts', tokens: ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] },
];

const RADII = ['sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'];
const SHADOWS = ['xs', 'sm', 'md', 'lg', 'xl', 'card', 'pop', 'drag'];
const CONTROLS = ['xs', 'sm', 'md', 'lg'];

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <section className="space-y-4">
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">{title}</h2>
                {description && <p className="max-w-[60ch] text-pretty text-fg-2">{description}</p>}
            </div>
            {children}
        </section>
    );
}

/** The values of a theme, shown in that theme whatever the one of the site. */
export function ThemeShowcase({ item }: { item: RegistryItem }) {
    const { theme = {}, light = {}, dark = {} } = item.cssVars ?? {};
    // Inline styles read the value, not `var(--text-lg)`: the page may be in the other theme.
    const has = (prefix: string) => (name: string) => `${prefix}-${name}` in theme;
    const sizes = Object.keys(theme)
        .filter((name) => name.startsWith('text-') && !name.includes('--'))
        .map((name) => name.slice('text-'.length));
    const tones = Object.keys(light).filter((name) => name.startsWith('tone-'));

    return (
        <div data-theme={item.name.replace('-theme', '')} className="space-y-12 text-foreground">
            <Section title="Colors" description="The light value, then the dark one. The swatches follow the mode of the page.">
                {[...COLOR_GROUPS, { label: 'Tones', tokens: tones }].map((group) => {
                    const tokens = group.tokens.filter((token) => token in light);

                    return (
                        tokens.length > 0 && (
                            <div key={group.label} className="space-y-2">
                                <h3 className="text-xs font-medium text-muted-foreground">{group.label}</h3>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                                    {tokens.map((token) => (
                                        <div key={token} className="overflow-hidden rounded-lg border bg-card">
                                            <div className="h-12 border-b" style={{ background: `var(--${token})` }} />
                                            <div className="space-y-0.5 px-2 py-1.5">
                                                <p className="font-mono text-xs font-medium">--{token}</p>
                                                <p className="font-mono text-xs [overflow-wrap:anywhere] text-muted-foreground">
                                                    {light[token]}
                                                </p>
                                                <p className="font-mono text-xs [overflow-wrap:anywhere] text-muted-foreground">
                                                    {dark[token] ?? 'The same'}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    );
                })}
            </Section>

            <Section title="Text sizes" description="Those the theme sets. The others stay as Tailwind has them.">
                <div className="divide-y rounded-lg border bg-card">
                    {sizes.map((size) => (
                        <div key={size} className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                            <span className="w-28 shrink-0 font-mono text-xs text-muted-foreground">
                                text-{size}
                                <br />
                                {theme[`text-${size}`]} / {theme[`text-${size}--line-height`]}
                            </span>
                            <span
                                style={{
                                    fontSize: theme[`text-${size}`],
                                    lineHeight: theme[`text-${size}--line-height`],
                                }}
                            >
                                Book an appointment at city hall
                            </span>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Control heights" description="Buttons, fields and lists share them.">
                <div className="flex flex-wrap items-end gap-4">
                    {CONTROLS.filter(has('spacing-control')).map((size) => (
                        <div key={size} className="flex flex-col items-center gap-1.5">
                            <div
                                className="flex items-center rounded-md border border-border-strong bg-card px-4"
                                style={{ height: theme[`spacing-control-${size}`] }}
                            >
                                {theme[`spacing-control-${size}`]}
                            </div>
                            <span className="font-mono text-xs text-muted-foreground">h-control-{size}</span>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Radii" description={`They follow --radius (${light.radius}).`}>
                <div className="flex flex-wrap gap-4">
                    {RADII.filter(has('radius')).map((radius) => (
                        <div key={radius} className="flex flex-col items-center gap-1.5">
                            <div
                                className="size-16 border-2 border-primary bg-primary/10"
                                style={{ borderRadius: theme[`radius-${radius}`] }}
                            />
                            <span className="font-mono text-xs text-muted-foreground">rounded-{radius}</span>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Shadows" description="Tinted with the blue-grey of the neutrals.">
                <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-6 rounded-xl bg-muted p-6">
                    {SHADOWS.filter(has('shadow')).map((shadow) => (
                        <div
                            key={shadow}
                            className="flex h-20 items-center justify-center rounded-lg bg-card font-mono text-xs text-muted-foreground"
                            style={{ boxShadow: theme[`shadow-${shadow}`] }}
                        >
                            shadow-{shadow}
                        </div>
                    ))}
                </div>
            </Section>
        </div>
    );
}
