import 'client-only';

import { useSelector } from '@xstate/react';
import { usePostMachines } from '../../machines-react-contexts/post-machines.react-context';
import {
  isCreatePostLoading,
  selectCreatePostErrorMessage,
} from '../../machines/create-post/create-post.selectors';

/**
 * Returns the create-post machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useCreatePostMachineAccessor() {
  const { createPostActorRef } = usePostMachines();

  const uiState = {
    errorMessage: useSelector(createPostActorRef, (snapshot) =>
      selectCreatePostErrorMessage(snapshot.context),
    ),
    isLoading: useSelector(createPostActorRef, (snapshot) =>
      isCreatePostLoading(snapshot.value),
    ),
  };

  const eventSenders = {
    submitCreatePost: (params: {
      image: File | null;
      title: string;
      content: string;
      topics: Array<string>;
    }) =>
      createPostActorRef.send({
        type: 'createPost.submit',
        ...params,
      }),
  };

  return { uiState, eventSenders };
}
