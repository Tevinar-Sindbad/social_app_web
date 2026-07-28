import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import { ChatUserSummaryModel } from '@/features/chat/server/data/models/common/chat-user-summary-model';

/**
 * Data-layer representation of one cursor-based chat-candidate slice.
 */
export class ChatCandidateListSliceModel {
  constructor(params: {
    candidates: Array<ChatUserSummaryModel>;
    nextCursor: string | null;
  }) {
    this.candidates = params.candidates;
    this.nextCursor = params.nextCursor;
  }

  readonly candidates: Array<ChatUserSummaryModel>;
  readonly nextCursor: string | null;

  static fromJson(json: Record<string, unknown>): ChatCandidateListSliceModel {
    const candidates = JsonReader.readList(
      json,
      'candidates',
      'Chat candidate list slice payload',
    );

    return new ChatCandidateListSliceModel({
      candidates: candidates.map((candidate) =>
        ChatUserSummaryModel.fromJson(
          JsonReader.asObject(
            candidate,
            'candidates[]',
            'Chat candidate list slice payload',
          ),
        ),
      ),
      nextCursor: JsonReader.readNullableString(
        json,
        'nextCursor',
        'Chat candidate list slice payload',
      ),
    });
  }

  toReadModel(): ChatCandidateListSlice {
    return new ChatCandidateListSlice({
      candidates: this.candidates.map((candidate) => candidate.toEntity()),
      nextCursor: this.nextCursor,
    });
  }
}
