/**
 * Domain entity representing one public chat user summary.
 */
export class ChatUserSummary {
  constructor(params: { id: string; name: string }) {
    this.id = params.id;
    this.name = params.name;
  }

  readonly id: string;
  readonly name: string;
}
