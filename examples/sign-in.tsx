'use client';

import Link from 'next/link';
import { SignIn } from '@/components/templates/sign-in';

export default function SignInPage() {
    return (
        <SignIn
            link={Link}
            brand={<span className="font-semibold">Household</span>}
            forgotHref="/forgot-password"
            signUpHref="/sign-up"
            onSignIn={async (credentials) => {
                const answer = await fetch('/api/sign-in', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(credentials),
                });

                if (!answer.ok) {
                    return 'Wrong email address or password. Check both, then try again.';
                }

                window.location.assign('/overview');
            }}
        />
    );
}
