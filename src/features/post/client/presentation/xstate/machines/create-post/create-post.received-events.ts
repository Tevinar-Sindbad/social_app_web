import 'client-only';

export type CreatePostReceivedEvent = Readonly<{
  type: 'createPost.submit';
  image: File | null;
  title: string;
  content: string;
  topics: Array<string>;
}>;
