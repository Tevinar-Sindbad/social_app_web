import { fireEvent, render, screen } from '@testing-library/react';
import { ProfileNameOnboardingForm } from './profile-name-onboarding-form';
import { useProfileNameOnboardingForm } from './use-profile-name-onboarding-form';

jest.mock('./use-profile-name-onboarding-form', () => ({
  useProfileNameOnboardingForm: jest.fn(),
}));

const mockedUseProfileNameOnboardingForm = jest.mocked(
  useProfileNameOnboardingForm,
);

describe('ProfileNameOnboardingForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('given a loading hook state with an error when the form renders then it reflects the disabled controls and error message', () => {
    mockedUseProfileNameOnboardingForm.mockReturnValue({
      errorMessage: 'Please enter a valid profile name.',
      isLoading: true,
      handleSubmit: jest.fn(),
    });

    render(<ProfileNameOnboardingForm />);

    expect(screen.getByLabelText('Profile name')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Continue' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid profile name.',
    );
  });

  it('given an idle hook state when the form is submitted then it forwards the submit to the hook handler', () => {
    const handleSubmit = jest.fn();

    mockedUseProfileNameOnboardingForm.mockReturnValue({
      errorMessage: null,
      isLoading: false,
      handleSubmit,
    });

    render(<ProfileNameOnboardingForm />);
    fireEvent.submit(
      screen.getByRole('button', { name: 'Continue' }).closest('form')!,
    );

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });
});
