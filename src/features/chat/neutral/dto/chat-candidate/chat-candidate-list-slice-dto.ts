import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';

/**
 * Serializable cursor-based chat-candidate payload.
 */
export type ChatCandidateListSliceDto = {
  readonly candidates: Array<ChatUserSummaryDto>;
  readonly nextCursor: string | null;
};
