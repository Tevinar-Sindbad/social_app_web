import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * Data-layer representation of one chat user summary payload.
 */
export class ChatUserSummaryModel {
  constructor(params: { id: string; name: string }) {
    this.id = params.id;
    this.name = params.name;
  }

  readonly id: string;
  readonly name: string;

  static fromJson(json: Record<string, unknown>): ChatUserSummaryModel {
    return new ChatUserSummaryModel({
      id: JsonReader.readString(json, 'id', 'Chat user summary payload'),
      name: JsonReader.readString(json, 'name', 'Chat user summary payload'),
    });
  }

  toEntity(): ChatUserSummary {
    return new ChatUserSummary({
      id: this.id,
      name: this.name,
    });
  }
}
