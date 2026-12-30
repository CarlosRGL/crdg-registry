'use client';

import { CircleAlertIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
import { useState } from 'react';
import type { ElementType, FormEvent, ReactNode } from 'react';
import { FormField } from '@/components/crdg/form-field';
import { StableLabel } from '@/components/crdg/stable-label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type Credentials = {
    email: string;
    password: string;
    remember: boolean;
};

/** Sign in with an email address and a password, on the same paper as the rest of the app. */
export function SignIn({
    brand,
    onSignIn,
    forgotHref,
    signUpHref,
    link: Link = 'a',
}: {
    /** Logo and name. */
    brand: ReactNode;
    /** Returns what to do when it is refused: "Wrong password. Check it, or choose a new one." Rejects without an answer. */
    onSignIn: (credentials: Credentials) => Promise<string | void>;
    forgotHref: string;
    /** Without it, nobody can create an account from here. */
    signUpHref?: string;
    /** The link of your router: `Link` from Next.js, Inertia, React Router… */
    link?: ElementType;
}) {
    const [shown, setShown] = useState(false);
    const [refused, setRefused] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string }>(
        {},
    );
    const [isWaiting, setIsWaiting] = useState(false);
    const Eye = shown ? EyeOffIcon : EyeIcon;

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isWaiting) {
            return;
        }

        const form = event.currentTarget;
        const {
            email = '',
            password = '',
            remember,
        } = Object.fromEntries(new FormData(form)) as Record<
            string,
            string | undefined
        >;
        const missing = {
            ...(!/^\S+@\S+$/.test(email.trim()) && {
                email: 'Write your email address, such as alex@example.com.',
            }),
            ...(!password && { password: 'Write your password.' }),
        };
        const [first] = Object.keys(missing);
        setErrors(missing);
        setRefused('');

        if (first) {
            form.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
            return;
        }

        setIsWaiting(true);

        const reason = await onSignIn({
            email: email.trim(),
            password,
            remember: remember !== undefined,
        }).catch(
            () =>
                'No answer from the server. Check your connection, then try again.',
        );

        setIsWaiting(false);

        if (reason) {
            setRefused(reason);
            form.querySelector<HTMLInputElement>('[name=password]')?.select();
        }
    };

    return (
        <main className="flex min-h-svh flex-col items-center bg-sidebar px-4 pt-[max(2rem,12svh)] pb-8 text-sm text-sidebar-foreground [html:has(&)]:bg-sidebar">
            <div className="mb-6">{brand}</div>
            <div className="w-full max-w-sm rounded-xl border bg-background p-5 text-foreground shadow-xs sm:p-6">
                <h1 className="text-lg font-semibold">Sign in</h1>
                <form
                    noValidate
                    onSubmit={submit}
                    className="mt-5 flex flex-col gap-4"
                >
                    {/* Always there, so a screen reader hears it fill. */}
                    <div role="alert" className="contents">
                        {refused && (
                            <p className="flex gap-2 rounded-lg bg-negative/10 px-3 py-2 [overflow-wrap:anywhere]">
                                <CircleAlertIcon
                                    aria-hidden
                                    className="mt-0.5 size-4 shrink-0 text-negative"
                                />
                                {refused}
                            </p>
                        )}
                    </div>
                    <FormField label="Email address" error={errors.email}>
                        {(field) => (
                            <Input
                                {...field}
                                type="email"
                                name="email"
                                autoComplete="username"
                                spellCheck={false}
                                className="pointer-coarse:h-11"
                            />
                        )}
                    </FormField>
                    <FormField label="Password" error={errors.password}>
                        {(field) => (
                            <div className="relative">
                                <Input
                                    {...field}
                                    type={shown ? 'text' : 'password'}
                                    name="password"
                                    autoComplete="current-password"
                                    // Shown, it is a text: no capital, and nothing sent to a spell checker.
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    className="pe-11 pointer-coarse:h-11"
                                />
                                <button
                                    type="button"
                                    aria-label="Show the password"
                                    aria-pressed={shown}
                                    onClick={() => setShown(!shown)}
                                    className="absolute inset-y-0 end-0 flex w-11 touch-manipulation items-center justify-center rounded-md text-muted-foreground outline-current transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4"
                                >
                                    <Eye aria-hidden className="size-4" />
                                </button>
                            </div>
                        )}
                    </FormField>
                    <div className="flex flex-wrap items-center justify-between gap-x-4">
                        <label className="flex min-h-8 cursor-pointer items-center gap-2 pointer-coarse:min-h-11">
                            <input
                                type="checkbox"
                                name="remember"
                                defaultChecked
                                className="size-4 accent-primary outline-offset-2 outline-current focus-visible:outline-2"
                            />
                            Stay signed in
                        </label>
                        <Link
                            href={forgotHref}
                            className="flex min-h-8 items-center rounded-sm underline underline-offset-4 outline-current focus-visible:outline-2 pointer-coarse:min-h-11"
                        >
                            Forgot your password?
                        </Link>
                    </div>
                    <Button
                        type="submit"
                        // Not `disabled`: the button keeps the keyboard focus.
                        aria-disabled={isWaiting}
                        className="w-full aria-disabled:opacity-50 pointer-coarse:h-11"
                    >
                        <StableLabel
                            labels={['Sign in', 'Signing in…']}
                            current={isWaiting ? 'Signing in…' : 'Sign in'}
                        />
                    </Button>
                </form>
            </div>
            {signUpHref && (
                <p className="mt-6 text-muted-foreground">
                    No account yet?{' '}
                    <Link
                        href={signUpHref}
                        className="relative rounded-sm text-foreground underline underline-offset-4 outline-current focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
                    >
                        Create one
                    </Link>
                </p>
            )}
        </main>
    );
}
