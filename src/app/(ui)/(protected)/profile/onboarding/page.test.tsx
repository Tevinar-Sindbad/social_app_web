import { err, ok } from 'neverthrow';
import { render, screen } from '@testing-library/react';
import { redirect } from 'next/navigation';
import { UnauthorizedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { Profile } from '@/features/profile/neutral/domain/entities/profile';
import { ResolveAuthenticatedUserProfileUseCase } from '@/features/profile/server/application/use-cases/resolve-authenticated-user-profile.use-case';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';
import ProfileOnboardingPage from './page';

const executeMock = jest.fn();

jest.mock('next/navigation', () => ({
  redirect: jest.fn(),
}));

jest.mock('@/shell/server/dependencies/init-dependencies', () => ({
  serverContainer: {
    resolve: jest.fn(),
  },
}));

jest.mock(
  '@/features/profile/client/presentation/xstate/machines-react-contexts/profile-onboarding.react-context',
  () => ({
    ProfileOnboardingProvider: (props: { children: React.ReactNode }) => (
      <div data-testid="profile-onboarding-provider">{props.children}</div>
    ),
  }),
);

jest.mock(
  '@/features/profile/client/presentation/components/boundaries/profile-name-onboarding-form',
  () => ({
    ProfileNameOnboardingForm: () => <div>Profile name onboarding form</div>,
  }),
);

const mockRedirect = jest.mocked(redirect);
const mockResolve = jest.mocked(serverContainer.resolve);

describe('ProfileOnboardingPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRedirect.mockImplementation((target: string) => {
      throw new Error(`redirect:${target}`);
    });
    mockResolve.mockReturnValue({
      execute: executeMock,
    });
  });

  it('given an unauthorized profile result when the onboarding page resolves then it redirects to sign-in', async () => {
    executeMock.mockResolvedValue(err(new UnauthorizedFailure()));

    await expect(ProfileOnboardingPage()).rejects.toThrow(
      `redirect:${uiRoutes.auth.signIn}`,
    );
    expect(mockResolve).toHaveBeenCalledWith(
      ResolveAuthenticatedUserProfileUseCase,
    );
  });

  it('given an existing authenticated profile when the onboarding page resolves then it redirects home', async () => {
    executeMock.mockResolvedValue(
      ok({
        kind: 'authenticatedUserProfile',
        profile: new Profile({
          id: 'profile-1',
          name: 'Alice',
        }),
      }),
    );

    await expect(ProfileOnboardingPage()).rejects.toThrow(
      `redirect:${uiRoutes.home}`,
    );
  });

  it('given a missing authenticated profile when the onboarding page resolves then it renders the onboarding provider and form', async () => {
    executeMock.mockResolvedValue(
      ok({
        kind: 'authenticatedUserProfileMissing',
      }),
    );

    render(await ProfileOnboardingPage());

    expect(
      screen.getByTestId('profile-onboarding-provider'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Profile name onboarding form'),
    ).toBeInTheDocument();
    expect(mockRedirect).not.toHaveBeenCalled();
  });
});
