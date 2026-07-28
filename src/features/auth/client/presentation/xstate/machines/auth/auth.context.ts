import 'client-only';

export type AuthContext = Readonly<{
  requestedEmail: string | null;
}>;
