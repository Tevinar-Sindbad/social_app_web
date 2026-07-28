/**
 * Shared profile failure messages used across client and server.
 */
export const ProfileFailureMessages = {
  invalidName: 'Please enter a valid profile name.',
  profileAlreadyExists: 'Your profile already exists.',
  unexpectedCreateProfileNameClientFailure:
    'Unexpected profile request failure.',
} as const;
