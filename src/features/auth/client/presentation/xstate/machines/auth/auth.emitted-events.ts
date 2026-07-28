import 'client-only';

export type AuthSignedIn = Readonly<{
  type: 'auth.signedIn';
}>;

export type AuthConfirmEmailRequired = Readonly<{
  type: 'auth.confirmEmailRequired';
}>;

export type AuthConfirmationEmailResent = Readonly<{
  type: 'auth.confirmationEmailResent';
}>;

export type AuthSignInFailed = Readonly<{
  type: 'auth.signInFailed';
  message: string;
}>;

export type AuthSignUpFailed = Readonly<{
  type: 'auth.signUpFailed';
  message: string;
}>;

export type AuthResendConfirmationEmailFailed = Readonly<{
  type: 'auth.resendConfirmationEmailFailed';
  message: string;
}>;

export type AuthEmittedEvent =
  | AuthSignedIn
  | AuthConfirmEmailRequired
  | AuthConfirmationEmailResent
  | AuthSignInFailed
  | AuthSignUpFailed
  | AuthResendConfirmationEmailFailed;
