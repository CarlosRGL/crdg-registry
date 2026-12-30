/** The drawing of `app/icon.svg`, in the colors of the theme chosen on the site. */
export function Logo() {
    return (
        <svg viewBox="0 0 32 32" aria-hidden className="size-6">
            <rect width="32" height="32" rx="10" className="fill-primary" />
            <path
                className="fill-primary-foreground"
                d="M15 8h-3a8 8 0 0 0 0 16h3v-4h-3a4 4 0 0 1 0-8h3zM18 8h4v1.5A8 8 0 0 1 27.5 8h.5v4h-1.5a4.5 4.5 0 0 0-4.5 4.5V24h-4z"
            />
        </svg>
    );
}
