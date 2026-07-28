import type { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import type { ChatCandidateListSliceDto } from '@/features/chat/neutral/dto/chat-candidate/chat-candidate-list-slice-dto';
import { serializeChatUserSummary } from '@/features/chat/neutral/serializers/chat/serialize-chat-user-summary';

/**
 * Converts one chat-candidate slice into a DTO.
 */
export function serializeChatCandidateListSlice(
  slice: ChatCandidateListSlice,
): ChatCandidateListSliceDto {
  return {
    candidates: slice.candidates.map(serializeChatUserSummary),
    nextCursor: slice.nextCursor,
  };
}
