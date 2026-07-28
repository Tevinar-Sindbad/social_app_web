import 'client-only';

import { useEffect, useEffectEvent } from 'react';
import { useChatMachines } from '@/features/chat/client/presentation/xstate/machines-react-contexts/chat-shared-machines.react-context';
import type { ChatSessionChatResolved } from '@/features/chat/client/presentation/xstate/machines/chat-session/chat-session.emitted-events';

/**
 * Subscribes to the chat-session machine emitted event fired after one chat
 * was resolved or created.
 */
export function useOnChatSessionChatResolved(
  listener: (event: ChatSessionChatResolved) => void,
) {
  const { chatSessionActorRef: actorRef } = useChatMachines();
  const handleChatResolved = useEffectEvent(listener);

  useEffect(() => {
    const subscription = actorRef.on(
      'chatSession.chatResolved',
      handleChatResolved,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [actorRef]);
}
