import { redirect } from 'next/navigation';
import { UnauthorizedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { ProfileNameOnboardingForm } from '@/features/profile/client/presentation/components/boundaries/profile-name-onboarding-form';
import { ProfileOnboardingProvider } from '@/features/profile/client/presentation/xstate/machines-react-contexts/profile-onboarding.react-context';
import { ResolveAuthenticatedUserProfileUseCase } from '@/features/profile/server/application/use-cases/resolve-authenticated-user-profile.use-case';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Request-time onboarding page that redirects authenticated users who already
 * have a profile and otherwise renders the profile-name form.
 */
export default async function ProfileOnboardingPage() {
  const result = await serverContainer
    .resolve(ResolveAuthenticatedUserProfileUseCase)
    .execute();

  if (result.isErr()) {
    if (result.error instanceof UnauthorizedFailure) {
      redirect(uiRoutes.auth.signIn);
    }

    throw new Error(result.error.message);
  }

  if (result.value.kind === 'authenticatedUserProfile') {
    redirect(uiRoutes.home);
  }

  if (result.value.kind === 'authenticatedUserProfileMissing') {
    return (
      <div className="app-scrollbar-secondary flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex min-h-full items-center justify-center">
          <ProfileOnboardingProvider>
            <ProfileNameOnboardingForm />
          </ProfileOnboardingProvider>
        </div>
      </div>
    );
  }

  throw new Error('Unexpected profile onboarding state.');
}
