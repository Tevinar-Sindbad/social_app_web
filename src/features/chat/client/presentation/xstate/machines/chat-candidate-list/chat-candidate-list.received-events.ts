import 'client-only';

/**
 * Public events handled by the chat-candidate-list controller.
 */
export type ChatCandidateListLoadNextSliceRequested = Readonly<{
  type: 'chatCandidateList.loadNextSlice';
}>;

export type ChatCandidateListReceivedEvent =
  ChatCandidateListLoadNextSliceRequested;
