/**
 * Domain entity representing one app-owned user profile.
 */
export class Profile {
  constructor(params: { id: string; name: string }) {
    this.id = params.id;
    this.name = params.name;
  }

  readonly id: string;
  readonly name: string;
}
