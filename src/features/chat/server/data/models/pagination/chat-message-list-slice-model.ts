import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';
import { ChatMessageModel } from '@/features/chat/server/data/models/common/chat-message-model';

/**
 * Data-layer representation of one cursor-based chat-message slice.
 */
export class ChatMessageListSliceModel {
  constructor(params: {
    chatMessages: Array<ChatMessageModel>;
    nextCursor: string | null;
  }) {
    this.chatMessages = params.chatMessages;
    this.nextCursor = params.nextCursor;
  }

  readonly chatMessages: Array<ChatMessageModel>;
  readonly nextCursor: string | null;

  static fromJson(json: Record<string, unknown>): ChatMessageListSliceModel {
    const chatMessages = JsonReader.readList(
      json,
      'chatMessages',
      'Chat message list slice payload',
    );

    return new ChatMessageListSliceModel({
      chatMessages: chatMessages.map((chatMessage) =>
        ChatMessageModel.fromJson(
          JsonReader.asObject(
            chatMessage,
            'chatMessages[]',
            'Chat message list slice payload',
          ),
        ),
      ),
      nextCursor: JsonReader.readNullableString(
        json,
        'nextCursor',
        'Chat message list slice payload',
      ),
    });
  }

  toReadModel(): ChatMessageListSlice {
    return new ChatMessageListSlice({
      chatMessages: this.chatMessages.map((chatMessage) =>
        chatMessage.toEntity(),
      ),
      nextCursor: this.nextCursor,
    });
  }
}
