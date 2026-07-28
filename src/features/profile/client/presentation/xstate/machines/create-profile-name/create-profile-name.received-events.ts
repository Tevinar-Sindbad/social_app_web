import 'client-only';

export type CreateProfileNameSubmitRequested = Readonly<{
  type: 'createProfileName.submit';
  name: string;
}>;

export type CreateProfileNameReceivedEvent = CreateProfileNameSubmitRequested;
