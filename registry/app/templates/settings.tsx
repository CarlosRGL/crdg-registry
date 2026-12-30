'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { FormField, NativeSelect } from '@/components/crdg/form-field';
import { LoadError } from '@/components/crdg/load-error';
import { Modal } from '@/components/crdg/modal';
import { StableLabel } from '@/components/crdg/stable-label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/crdg/money';
import { cn } from '@/lib/utils';

export type SettingsValues = {
    name: string;
    email: string;
    locale: string;
    currency: string;
    alerts: Record<string, boolean>;
};

export type SettingsErrors = Partial<Record<'name' | 'email', string>>;

const LOCALES = {
    'en-GB': 'English (UK)',
    'en-US': 'English (US)',
    'fr-FR': 'Français',
    'de-DE': 'Deutsch',
};
const CURRENCIES = {
    EUR: 'Euro',
    GBP: 'Pound sterling',
    USD: 'US dollar',
    CHF: 'Swiss franc',
};

const ALERTS = [
    { id: 'budget', label: 'A budget is over', detail: 'The day it happens.' },
    {
        id: 'week',
        label: 'What the week cost',
        detail: 'Every Monday morning.',
    },
    {
        id: 'device',
        label: 'A new device signs in',
        detail: 'Right away, with its place and time.',
    },
];

/** Without the space that a phone keyboard adds after a word. */
const tidy = (values: SettingsValues) => ({
    ...values,
    name: values.name.trim(),
    email: values.email.trim(),
});

type Props = {
    /** Rejects when it could not be saved, or returns what to correct in a field. */
    onSave: (values: SettingsValues) => Promise<SettingsErrors | void>;
    onDelete: () => Promise<unknown>;
};

/**
 * The settings of an account. Each group says what it changes, and the bar at
 * the bottom comes only when there is something to save. The browser asks before
 * it closes the page on unsaved changes. A link of your router does not: it has
 * its own event for that.
 */
export function Settings({
    values,
    error = false,
    onRetry,
    ...actions
}: Props & {
    /** What is saved. Nothing while it loads. */
    values?: SettingsValues;
    /** They could not be loaded. */
    error?: boolean;
    onRetry: () => Promise<unknown>;
}) {
    return (
        <div className="@container mx-auto max-w-6xl text-sm">
            <h1 className="px-4 pt-4 text-lg leading-9 font-semibold @3xl:px-6 @3xl:pt-6 @3xl:text-xl">
                Settings
            </h1>
            <div className="px-4 pt-6 pb-8 @3xl:px-6">
                {values ? (
                    <Groups values={values} {...actions} />
                ) : error ? (
                    <LoadError
                        title="The settings could not be loaded."
                        description="Check your connection, then try again."
                        retryLabel="Try again"
                        onRetry={onRetry}
                    />
                ) : (
                    <SettingsSkeleton />
                )}
            </div>
        </div>
    );
}

function Group({
    title,
    about,
    children,
}: {
    title: string;
    about: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="grid gap-5 border-t py-8 first:border-t-0 first:pt-0 @3xl:grid-cols-[16rem_minmax(0,28rem)] @3xl:gap-12">
            <div>
                <h2 className="font-semibold">{title}</h2>
                <p className="mt-1 text-pretty [overflow-wrap:anywhere] text-muted-foreground">
                    {about}
                </p>
            </div>
            <div className="flex min-w-0 flex-col gap-5">{children}</div>
        </section>
    );
}

function Groups({
    values,
    onSave,
    onDelete,
}: Props & { values: SettingsValues }) {
    const id = useId();
    const form = useRef<HTMLFormElement>(null);
    const [draft, setDraft] = useState(values);
    const [errors, setErrors] = useState<SettingsErrors>({});
    const [status, setStatus] = useState<
        'ready' | 'saving' | 'saved' | 'failed'
    >('ready');
    const hasChanged = JSON.stringify(draft) !== JSON.stringify(values);
    const message =
        status === 'failed'
            ? 'Not saved. Check your connection, then try again.'
            : hasChanged
              ? 'Unsaved changes'
              : status !== 'ready'
                ? 'Changes saved'
                : '';

    const day = new Intl.DateTimeFormat(draft.locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    // "Changes saved" leaves after the time it takes to notice and read it.
    useEffect(() => {
        const timer = setTimeout(
            () => setStatus((now) => (now === 'saved' ? 'ready' : now)),
            5000,
        );

        return () => clearTimeout(timer);
    }, [status]);

    // Only while there is something to lose: a page that listens can miss the instant "Back".
    useEffect(() => {
        const ask = (event: BeforeUnloadEvent) => event.preventDefault();

        if (hasChanged) {
            window.addEventListener('beforeunload', ask);
        }

        return () => window.removeEventListener('beforeunload', ask);
    }, [hasChanged]);

    const change = (next: Partial<SettingsValues>) => {
        setDraft({ ...draft, ...next });
        setStatus('ready');
    };

    /** The buttons leave with the bar: the keyboard goes on from the form. */
    const leaveBar = () => {
        if (!form.current?.contains(document.activeElement)) {
            form.current?.focus({ preventScroll: true });
        }
    };

    const save = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (status === 'saving') {
            return;
        }

        const sent = tidy(draft);
        setDraft(sent);
        setStatus('saving');

        try {
            const wrong = (await onSave(sent)) ?? {};
            const [first] = Object.keys(wrong);
            setErrors(wrong);
            setStatus(first ? 'ready' : 'saved');

            if (first) {
                form.current
                    ?.querySelector<HTMLInputElement>(`[name=${first}]`)
                    ?.focus();
            } else {
                leaveBar();
            }
        } catch {
            setStatus('failed');
        }
    };

    return (
        <>
            <form
                ref={form}
                id={id}
                aria-label="Settings"
                tabIndex={-1}
                noValidate
                onSubmit={save}
                // What takes the focus stops above the bar.
                className="outline-none [&_:is(input,select)]:scroll-mb-24"
            >
                <Group
                    title="Profile"
                    about="The people you share an account with see your name."
                >
                    <FormField label="Name" error={errors.name}>
                        {(field) => (
                            <Input
                                {...field}
                                name="name"
                                autoComplete="name"
                                className="pointer-coarse:h-11"
                                value={draft.name}
                                onChange={(event) =>
                                    change({ name: event.target.value })
                                }
                            />
                        )}
                    </FormField>
                    <FormField label="Email address" error={errors.email}>
                        {(field) => (
                            <Input
                                {...field}
                                type="email"
                                name="email"
                                autoComplete="email"
                                className="pointer-coarse:h-11"
                                value={draft.email}
                                onChange={(event) =>
                                    change({ email: event.target.value })
                                }
                            />
                        )}
                    </FormField>
                </Group>
                <Group
                    title="Language and currency"
                    about={
                        <>
                            Dates and amounts look like{' '}
                            <span className="whitespace-nowrap">
                                {day.format(new Date(2026, 11, 30))}
                            </span>{' '}
                            and{' '}
                            <span className="whitespace-nowrap">
                                {formatMoney(123456, draft)}
                            </span>
                            .
                        </>
                    }
                >
                    <div className="grid gap-5 @md:grid-cols-2 @md:gap-4">
                        <FormField label="Language">
                            {(field) => (
                                <NativeSelect
                                    {...field}
                                    className="pointer-coarse:h-11"
                                    value={draft.locale}
                                    onChange={(event) =>
                                        change({ locale: event.target.value })
                                    }
                                >
                                    {Object.entries(LOCALES).map(
                                        ([locale, name]) => (
                                            <option key={locale} value={locale}>
                                                {name}
                                            </option>
                                        ),
                                    )}
                                </NativeSelect>
                            )}
                        </FormField>
                        <FormField label="Currency">
                            {(field) => (
                                <NativeSelect
                                    {...field}
                                    className="pointer-coarse:h-11"
                                    value={draft.currency}
                                    onChange={(event) =>
                                        change({ currency: event.target.value })
                                    }
                                >
                                    {Object.entries(CURRENCIES).map(
                                        ([currency, name]) => (
                                            <option
                                                key={currency}
                                                value={currency}
                                            >
                                                {name}
                                            </option>
                                        ),
                                    )}
                                </NativeSelect>
                            )}
                        </FormField>
                    </div>
                </Group>
                <Group title="Emails" about={`Sent to ${values.email}.`}>
                    <ul className="-my-2">
                        {ALERTS.map(({ id, label, detail }) => (
                            <li key={id}>
                                {/* The whole row turns the switch on. */}
                                <label className="flex min-h-14 cursor-pointer items-center justify-between gap-6 py-2">
                                    <span className="min-w-0">
                                        <span className="block font-medium">
                                            {label}
                                        </span>
                                        <span className="block text-muted-foreground">
                                            {detail}
                                        </span>
                                    </span>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        checked={draft.alerts[id] ?? false}
                                        onChange={(event) =>
                                            change({
                                                alerts: {
                                                    ...draft.alerts,
                                                    [id]: event.target.checked,
                                                },
                                            })
                                        }
                                        className="relative h-5 w-9 shrink-0 cursor-pointer appearance-none rounded-full bg-muted-foreground/70 outline-offset-2 outline-current transition-colors duration-150 before:absolute before:start-0.5 before:top-0.5 before:size-4 before:rounded-full before:bg-background before:transition-[translate] before:duration-150 checked:bg-primary checked:before:translate-x-4 focus-visible:outline-2 motion-reduce:transition-none motion-reduce:before:transition-none rtl:checked:before:-translate-x-4 forced-colors:appearance-auto forced-colors:before:hidden"
                                    />
                                </label>
                            </li>
                        ))}
                    </ul>
                </Group>
            </form>
            <Group
                title="Delete the account"
                about="Your transactions, budgets and files go with it."
            >
                <DeleteAccount email={values.email} onDelete={onDelete} />
            </Group>
            {/* Always there, so a screen reader hears it change. */}
            <p role="status" className="sr-only">
                {message}
            </p>
            {message && (
                // Last on the page, so it pushes nothing when it comes. Above the tab bar of `AppShell` on phones.
                <div className="sticky bottom-[max(var(--tab-bar,0px),1.25rem)] z-10 flex items-center gap-2 rounded-2xl border bg-popover p-2 ps-4 text-popover-foreground shadow-lg transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none starting:translate-y-3 starting:opacity-0">
                    <p
                        aria-hidden
                        className={cn(
                            'min-w-0 flex-1 py-1',
                            status === 'failed' && 'text-negative',
                        )}
                    >
                        {message}
                    </p>
                    {hasChanged && (
                        <>
                            <Button
                                type="button"
                                variant="ghost"
                                className="pointer-coarse:h-11"
                                onClick={() => {
                                    change(values);
                                    setErrors({});
                                    leaveBar();
                                }}
                            >
                                Discard
                            </Button>
                            <Button
                                type="submit"
                                form={id}
                                // Not `disabled`: the button keeps the keyboard focus.
                                aria-disabled={status === 'saving'}
                                className="aria-disabled:opacity-50 pointer-coarse:h-11"
                            >
                                <StableLabel
                                    labels={['Save', 'Saving…']}
                                    current={
                                        status === 'saving' ? 'Saving…' : 'Save'
                                    }
                                />
                            </Button>
                        </>
                    )}
                </div>
            )}
        </>
    );
}

function DeleteAccount({
    email,
    onDelete,
}: Pick<Props, 'onDelete'> & { email: string }) {
    const [open, setOpen] = useState(false);
    const [status, setStatus] = useState<
        'ready' | 'refused' | 'deleting' | 'failed'
    >('ready');

    const remove = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (status === 'deleting') {
            return;
        }

        const field = event.currentTarget.querySelector('input');

        if (field?.value.trim().toLowerCase() !== email.toLowerCase()) {
            setStatus('refused');
            field?.focus();
            return;
        }

        setStatus('deleting');

        try {
            await onDelete();
            setOpen(false);
            setStatus('ready');
        } catch {
            setStatus('failed');
        }
    };

    return (
        <div>
            <Button
                type="button"
                variant="outline"
                className="pointer-coarse:h-11"
                onClick={() => {
                    setStatus('ready');
                    setOpen(true);
                }}
            >
                Delete the account
            </Button>
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="Delete the account?"
                description="Your transactions, budgets and files are erased for good. Nobody can bring them back."
            >
                <form noValidate onSubmit={remove}>
                    <FormField
                        label={`Type ${email} to confirm`}
                        error={
                            status === 'refused'
                                ? `Type ${email}, the address of this account.`
                                : undefined
                        }
                    >
                        {(field) => (
                            <Input
                                {...field}
                                type="email"
                                autoComplete="off"
                                spellCheck={false}
                                className="pointer-coarse:h-11"
                            />
                        )}
                    </FormField>
                    {/* Always there, so a screen reader hears it fill. */}
                    <div role="alert" className="contents">
                        {status === 'failed' && (
                            <p className="mt-4 text-negative">
                                The account could not be deleted. Check your
                                connection, then try again.
                            </p>
                        )}
                    </div>
                    <div className="mt-6 flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            className="pointer-coarse:h-11"
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="destructive"
                            aria-disabled={status === 'deleting'}
                            className="aria-disabled:opacity-50 pointer-coarse:h-11"
                        >
                            <StableLabel
                                labels={['Delete the account', 'Deleting…']}
                                current={
                                    status === 'deleting'
                                        ? 'Deleting…'
                                        : 'Delete the account'
                                }
                            />
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

/** The same groups, so nothing moves when they arrive. */
function SettingsSkeleton() {
    const bar = 'animate-pulse rounded-md bg-muted motion-reduce:animate-none';

    return (
        <div role="status">
            <span className="sr-only">Loading the settings</span>
            {[2, 1, 3].map((fields, group) => (
                <div
                    key={group}
                    className="grid gap-5 border-t py-8 first-of-type:border-t-0 first-of-type:pt-0 @3xl:grid-cols-[16rem_minmax(0,28rem)] @3xl:gap-12"
                >
                    <div>
                        <div className={cn(bar, 'h-5 w-28')} />
                        <div className={cn(bar, 'mt-2 h-4 w-52 max-w-full')} />
                    </div>
                    <div className="flex flex-col gap-5">
                        {Array.from({ length: fields }, (_, field) => (
                            <div key={field} className={cn(bar, 'h-14')} />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
