import { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import type { ChatCandidateListSliceDto } from '@/features/chat/neutral/dto/chat-candidate/chat-candidate-list-slice-dto';
import { deserializeChatUserSummary } from '@/features/chat/client/data/deserializers/common/deserialize-chat-user-summary';

/**
 * Converts one chat-candidate slice DTO into the domain read model.
 */
export function deserializeChatCandidateListSlice(
  slice: ChatCandidateListSliceDto,
): ChatCandidateListSlice {
  return new ChatCandidateListSlice({
    candidates: slice.candidates.map(deserializeChatUserSummary),
    nextCursor: slice.nextCursor,
  });
}
