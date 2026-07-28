import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import { ChatModel } from '@/features/chat/server/data/models/common/chat-model';

/**
 * Data-layer representation of one cursor-based chat-list slice.
 */
export class ChatListSliceModel {
  constructor(params: { chats: Array<ChatModel>; nextCursor: string | null }) {
    this.chats = params.chats;
    this.nextCursor = params.nextCursor;
  }

  readonly chats: Array<ChatModel>;
  readonly nextCursor: string | null;

  static fromJson(json: Record<string, unknown>): ChatListSliceModel {
    const chats = JsonReader.readList(json, 'chats', 'Chat list slice payload');

    return new ChatListSliceModel({
      chats: chats.map((chat) =>
        ChatModel.fromJson(
          JsonReader.asObject(chat, 'chats[]', 'Chat list slice payload'),
        ),
      ),
      nextCursor: JsonReader.readNullableString(
        json,
        'nextCursor',
        'Chat list slice payload',
      ),
    });
  }

  toReadModel(): ChatListSlice {
    return new ChatListSlice({
      chats: this.chats.map((chat) => chat.toEntity()),
      nextCursor: this.nextCursor,
    });
  }
}
