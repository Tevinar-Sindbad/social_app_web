import 'client-only';

export type SignOutSignedOut = Readonly<{
  type: 'signOut.signedOut';
}>;

export type SignOutEmittedEvent = SignOutSignedOut;
