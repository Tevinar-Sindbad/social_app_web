import 'client-only';

import type { Post } from '@/features/post/neutral/domain/entities/post';
import { useCreatePostMachineAccessor } from '../machine-bindings/create-post/use-create-post-machine.accessor';
import { useOnCreatePostCreated } from '../machine-bindings/create-post/use-create-post-machine.emitted-events';
import { usePostListMachineAccessor } from '../machine-bindings/post-list/use-post-list-machine.accessor';

/**
 * Exposes create-post machine state and public events. When one caller opts
 * into the created-post workflow callback, this coordinator also propagates
 * the emitted created post into the shared post-list machine.
 */
export function useCreatePostCoordinator(
  params?: Readonly<{
    onPostCreated?: (post: Post) => void;
  }>,
) {
  const createPost = useCreatePostMachineAccessor();
  const postList = usePostListMachineAccessor();

  useOnCreatePostCreated((event) => {
    if (params?.onPostCreated === undefined) {
      return;
    }

    postList.eventSenders.prependCreatedPost(event.post);
    params.onPostCreated(event.post);
  });

  return createPost;
}
