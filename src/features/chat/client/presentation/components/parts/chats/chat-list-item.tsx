import 'client-only';

import {
  formatToDay,
  formatToHour,
  isSameDay,
} from '@/core/neutral/ui/format-date';
import {
  appBodySmallClassName,
  appLabelMediumClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { ChatUserIcon } from '@/features/chat/client/presentation/components/parts/shared/chat-user-icon';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
/**
 * Compact chat preview row displayed in the chat list rail.
 */
export function ChatListItem(props: {
  readonly chat: Chat;
  readonly currentUserId: string;
  readonly isActive: boolean;
  readonly onSelectChat: (chat: Chat) => void;
}) {
  const lastMessage = props.chat.lastMessage;
  const lastMessageTimestamp = lastMessage?.createdAt ?? null;
  const chatLabel = computeChatLabel({
    chat: props.chat,
    currentUserId: props.currentUserId,
  });
  const lastMessagePreview = computeLastMessagePreview({
    chat: props.chat,
    currentUserId: props.currentUserId,
  });

  return (
    <button
      type="button"
      onClick={() => props.onSelectChat(props.chat)}
      aria-pressed={props.isActive}
      className={`cursor-pointer flex w-full items-center gap-3 px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green ${
        props.isActive
          ? 'bg-primary-background/60'
          : 'bg-transparent hover:bg-primary-background/35'
      }`}
    >
      <ChatUserIcon size="lg" />

      <div className="min-w-0 flex-1 border-b border-foreground/6 pb-3">
        <div className="flex items-start justify-between gap-3">
          <p className={`line-clamp-1 ${appLabelMediumClassName}`}>
            {chatLabel}
          </p>
          {lastMessageTimestamp === null ? null : (
            <span className="shrink-0 pt-0.5 text-[0.72rem] text-dark-foreground">
              {isSameDay(lastMessageTimestamp, new Date())
                ? formatToHour(lastMessageTimestamp)
                : formatToDay(lastMessageTimestamp)}
            </span>
          )}
        </div>

        <p className={`line-clamp-1 ${appBodySmallClassName}`}>
          {lastMessagePreview}
        </p>
      </div>
    </button>
  );
}

function computeChatLabel(params: {
  chat: Chat;
  currentUserId: string;
}): string {
  return params.chat.members
    .filter((member) => member.id !== params.currentUserId)
    .map((member) => member.name)
    .join(', ');
}

function computeLastMessagePreview(params: {
  chat: Chat;
  currentUserId: string;
}): string {
  const lastMessage = params.chat.lastMessage;

  if (lastMessage === null) {
    return 'No messages yet';
  }

  if (lastMessage.author?.id === params.currentUserId) {
    return `You: ${lastMessage.content}`;
  }

  if (params.chat.members.length > 2 && lastMessage.author !== null) {
    return `${lastMessage.author.name}: ${lastMessage.content}`;
  }

  return lastMessage.content;
}
