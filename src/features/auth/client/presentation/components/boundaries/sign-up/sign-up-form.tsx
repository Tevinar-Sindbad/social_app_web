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
import { signUpFormFields } from './sign-up-form-fields';
import { useSignUpForm } from './use-sign-up-form';

/**
 * Interactive sign-up form backed by the auth sign-up machine.
 */
export function SignUpForm() {
  const { errorMessage, handleSubmit, isLoading } = useSignUpForm();

  return (
    <form onSubmit={handleSubmit} className={appFormPanelClassName}>
      <div className="flex flex-col gap-2">
        <p
          className={`${appLabelSmallClassName} font-semibold uppercase tracking-[0.28em]`}
        >
          Join the community
        </p>
        <h1 className={appHeadlineLargeClassName}>Sign up</h1>
      </div>

      <AuthTextField
        label="Email"
        name={signUpFormFields.email}
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
        disabled={isLoading}
      />

      <AuthTextField
        label="Password"
        name={signUpFormFields.password}
        type="password"
        autoComplete="new-password"
        placeholder="Create a password"
        disabled={isLoading}
      />

      <div role="alert" className="min-h-5 text-sm text-error">
        {errorMessage}
      </div>

      <AuthGradientButton buttonText="Sign up" disabled={isLoading} />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href={uiRoutes.auth.signIn}
          className={appPrimaryTextLinkClassName}
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
