/**
 * Verified authenticated user extracted from the current Supabase server
 * session.
 */
export class AuthenticatedUser {
  constructor(params: { id: string; email: string | null }) {
    this.id = params.id;
    this.email = params.email;
  }

  readonly id: string;
  readonly email: string | null;
}
