/**
 * Shared chat-specific user-facing failure messages.
 */
export const ChatFailureMessages = {
  memberSelectionRequired: 'At least one chat member must be selected.',
  firstMessageContentRequired: 'First message content cannot be empty.',
  messageContentRequired: 'Message content cannot be empty.',
  invalidMembers: 'Please select valid chat members.',
  invalidMessageContent: 'Please enter a valid message.',
} as const;
