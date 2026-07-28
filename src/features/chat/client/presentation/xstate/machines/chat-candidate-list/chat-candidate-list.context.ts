import { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

export type ChatCandidateListContext = {
  hasLoadedInitialSlice: boolean;
  candidates: Array<ChatUserSummary>;
  nextCursor: string | null;
  errorMessage: string | null;
};
