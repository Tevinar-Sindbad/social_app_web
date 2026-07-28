import 'client-only';

import { useEffect, useEffectEvent } from 'react';
import { usePostMachines } from '../../machines-react-contexts/post-machines.react-context';
import type { CreatePostPostCreated } from '../../machines/create-post/create-post.emitted-events';

/**
 * Subscribes to the create-post machine emitted event fired after one post
 * was successfully created.
 */
export function useOnCreatePostCreated(
  listener: (event: CreatePostPostCreated) => void,
) {
  const { createPostActorRef } = usePostMachines();
  const handlePostCreated = useEffectEvent(listener);

  useEffect(() => {
    const subscription = createPostActorRef.on(
      'createPost.postCreated',
      handlePostCreated,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [createPostActorRef]);
}
