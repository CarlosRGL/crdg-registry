export type MoneyFormat = {
    /** Language tag: `fr-FR`, `en-GB`. */
    locale: string;
    /** ISO code: `EUR`. */
    currency: string;
    /** No decimals: `1 235 €`. */
    whole?: boolean;
};

const formatters = new Map<string, Intl.NumberFormat>();

/** Building a formatter is slow and a list shows hundreds of amounts: each one is kept. */
function formatterFor({ locale, currency, whole }: MoneyFormat) {
    const key = `${locale}/${currency}/${whole ? 'whole' : 'exact'}`;
    const known = formatters.get(key);

    if (known) {
        return known;
    }

    const formatter = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        ...(whole && { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    });
    formatters.set(key, formatter);

    return formatter;
}

/** Writes an amount in cents: `1 234,56 €` in French, `€1,234.56` in English. */
export function formatMoney(cents: number, format: MoneyFormat): string {
    const amount = format.whole ? Math.round(cents / 100) : cents / 100;

    // `+ 0`: the opposite of an empty total is `-0`, written `-0,00 €`.
    return formatterFor(format).format(amount + 0);
}

/** Writes cents in a form field the way people type them: `1234,56`, or `1234.56` in English. */
export function moneyToInput(cents: number, locale: string): string {
    return (cents / 100 + 0).toLocaleString(locale, {
        useGrouping: false,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

/** Spaces of any width and the currency go; the minus sign of some languages becomes a hyphen. */
function compact(input: string): string {
    return input.replace(/[\s\p{Sc}]/gu, '').replaceAll('−', '-');
}

/**
 * Reads an amount typed or pasted by a person (`1 234,56`, `1234.5`, `-21,56 €`,
 * `1.234,56`) into whole cents, without going through floating point.
 *
 * Returns null when it is not an amount, or when it can be read two ways:
 * `1.234` is a thousand and more in Spanish, a little over one in English.
 */
export function parseMoney(input: string): number | null {
    let amount = compact(input);

    // Two different separators: the first one marks the thousands.
    const thousands =
        /^[+-]?\d{1,3}([.,])\d{3}(?:\1\d{3})*(?!\1)[.,]\d{1,2}$/.exec(amount);

    if (thousands) {
        amount = amount.replaceAll(thousands[1], '');
    }

    const match = /^([+-]?)(\d+)(?:[.,](\d{0,2}))?$/.exec(amount);

    if (!match) {
        return null;
    }

    const [, sign, units, decimals = ''] = match;
    const cents = Number(units) * 100 + Number(decimals.padEnd(2, '0'));

    return sign === '-' && cents !== 0 ? -cents : cents;
}

/**
 * Reads an amount or a sum typed in a field (`650+20`, `100-12,50`) into whole
 * cents. Returns null when it is not one.
 */
export function evaluateMoney(input: string): number | null {
    const sum = compact(input);
    const terms = sum.match(/[+-]?[^+-]+/g);

    if (!terms || terms.join('') !== sum) {
        return null;
    }

    let total = 0;

    for (const term of terms) {
        const cents = parseMoney(term);

        if (cents === null) {
            return null;
        }

        total += cents;
    }

    return total;
}
