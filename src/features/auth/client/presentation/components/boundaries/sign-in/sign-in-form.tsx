'use client';

import Link from 'next/link';
import { appPrimaryTextLinkClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { appFormPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appHeadlineLargeClassName,
  appLabelSmallClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { AuthGradientButton } from '../../parts/shared/auth-gradient-button';
import { AuthTextField } from '../../parts/shared/auth-text-field';
import { signInFormFields } from './sign-in-form-fields';
import { useSignInForm } from './use-sign-in-form';

/**
 * Interactive sign-in form backed by the auth sign-in machine.
 */
export function SignInForm(
  props: Readonly<{ initialErrorMessage: string | null }>,
) {
  const { errorMessage, handleSubmit, isLoading } = useSignInForm({
    initialErrorMessage: props.initialErrorMessage,
  });

  return (
    <form onSubmit={handleSubmit} className={appFormPanelClassName}>
      <div className="flex flex-col gap-2">
        <p
          className={`${appLabelSmallClassName} font-semibold uppercase tracking-[0.28em]`}
        >
          Welcome back
        </p>
        <h1 className={appHeadlineLargeClassName}>Sign in</h1>
      </div>

      <AuthTextField
        label="Email"
        name={signInFormFields.email}
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
        disabled={isLoading}
      />

      <AuthTextField
        label="Password"
        name={signInFormFields.password}
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        disabled={isLoading}
      />

      <div role="alert" className="min-h-5 text-sm text-error">
        {errorMessage}
      </div>

      <AuthGradientButton buttonText="Sign in" disabled={isLoading} />

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href={uiRoutes.auth.signUp}
          className={appPrimaryTextLinkClassName}
        >
          Sign Up
        </Link>
      </p>
    </form>
  );
}
