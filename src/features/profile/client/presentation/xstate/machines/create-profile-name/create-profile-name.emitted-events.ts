import 'client-only';

export type CreateProfileNameCreated = Readonly<{
  type: 'createProfileName.profileCreated';
}>;

export type CreateProfileNameEmittedEvent = CreateProfileNameCreated;
