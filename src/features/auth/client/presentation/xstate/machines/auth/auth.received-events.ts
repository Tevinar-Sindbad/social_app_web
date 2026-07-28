import 'client-only';

export type AuthSubmitSignInRequested = Readonly<{
  type: 'auth.submitSignIn';
  email: string;
  password: string;
}>;

export type AuthSubmitSignUpRequested = Readonly<{
  type: 'auth.submitSignUp';
  email: string;
  password: string;
}>;

export type AuthResendConfirmationEmailRequested = Readonly<{
  type: 'auth.resendConfirmationEmail';
  email: string;
}>;

export type AuthReceivedEvent =
  | AuthSubmitSignInRequested
  | AuthSubmitSignUpRequested
  | AuthResendConfirmationEmailRequested;
