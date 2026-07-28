import 'client-only';

import { formatToHour } from '@/core/neutral/ui/format-date';
import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';

/**
 * One message bubble inside the chat-message-list view.
 */
export function ChatMessageBubble(props: {
  readonly chatMessage: ChatMessage;
  readonly isOwnMessage: boolean;
  readonly shouldShowAuthorName: boolean;
}) {
  return (
    <div
      className={`flex ${props.isOwnMessage ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-[0_18px_44px_rgba(24,24,32,0.16)] ${
          props.isOwnMessage
            ? 'rounded-tr-md bg-primary-green-muted text-foreground'
            : 'rounded-tl-md border border-foreground/6 bg-secondary-background text-foreground'
        }`}
      >
        {props.shouldShowAuthorName && props.chatMessage.author !== null ? (
          <p className="mb-1 text-xs font-semibold text-primary-green">
            {props.chatMessage.author.name}
          </p>
        ) : null}

        <div className="flex flex-wrap items-end justify-end gap-x-2 gap-y-1">
          <p className="mr-auto whitespace-pre-wrap text-[0.95rem] leading-6 text-inherit">
            {props.chatMessage.content}
          </p>
          <p className="text-right text-[0.72rem] text-dark-foreground">
            {formatToHour(props.chatMessage.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
}
