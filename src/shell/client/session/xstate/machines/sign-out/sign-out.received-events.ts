import 'client-only';

export type SignOutSubmitRequested = Readonly<{
  type: 'signOut.submit';
}>;

export type SignOutReceivedEvent = SignOutSubmitRequested;
