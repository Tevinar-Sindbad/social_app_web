import 'client-only';

import { useEffect, useEffectEvent } from 'react';
import { useChatMessageListMachine } from '@/features/chat/client/presentation/xstate/machines-react-contexts/chat-message-list.react-context';
import type { ChatMessageListChatMessageSent } from '@/features/chat/client/presentation/xstate/machines/chat-message-list/chat-message-list.emitted-events';

/**
 * Subscribes to the chat-message-list machine emitted event fired after one
 * message was successfully created.
 */
export function useOnChatMessageListChatMessageSent(
  listener: (event: ChatMessageListChatMessageSent) => void,
) {
  const chatMessageListActorRef = useChatMessageListMachine();
  const handleChatMessageSent = useEffectEvent(listener);

  useEffect(() => {
    const subscription = chatMessageListActorRef.on(
      'chatMessageList.chatMessageSent',
      handleChatMessageSent,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [chatMessageListActorRef]);
}
