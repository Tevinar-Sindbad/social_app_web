import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * Cursor-based chat-candidate slice.
 */
export class ChatCandidateListSlice {
  constructor(params: {
    candidates: Array<ChatUserSummary>;
    nextCursor: string | null;
  }) {
    this.candidates = params.candidates;
    this.nextCursor = params.nextCursor;
  }

  readonly candidates: Array<ChatUserSummary>;
  readonly nextCursor: string | null;
}
