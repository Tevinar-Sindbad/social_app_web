'use client';

import { appFormPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appBodyMediumClassName,
  appHeadlineLargeClassName,
  appLabelSmallClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { AuthGradientButton } from '@/features/auth/client/presentation/components/parts/shared/auth-gradient-button';
import { AuthTextField } from '@/features/auth/client/presentation/components/parts/shared/auth-text-field';
import { profileNameOnboardingFormFields } from './profile-name-onboarding-form-fields';
import { useProfileNameOnboardingForm } from './use-profile-name-onboarding-form';

/**
 * Interactive onboarding form that creates the app-owned profile name.
 */
export function ProfileNameOnboardingForm() {
  const { errorMessage, isLoading, handleSubmit } =
    useProfileNameOnboardingForm();

  return (
    <form onSubmit={handleSubmit} className={appFormPanelClassName}>
      <div className="flex flex-col gap-2">
        <p
          className={`${appLabelSmallClassName} font-semibold uppercase tracking-[0.28em]`}
        >
          Complete your profile
        </p>
        <h1 className={appHeadlineLargeClassName}>Choose your name</h1>
      </div>

      <p className={appBodyMediumClassName}>
        This is the public profile name shown inside the app.
      </p>

      <AuthTextField
        label="Profile name"
        name={profileNameOnboardingFormFields.name}
        type="text"
        autoComplete="nickname"
        placeholder="Your public name"
        disabled={isLoading}
      />

      <div role="alert" className="min-h-5 text-sm text-error">
        {errorMessage}
      </div>

      <AuthGradientButton buttonText="Continue" disabled={isLoading} />
    </form>
  );
}
