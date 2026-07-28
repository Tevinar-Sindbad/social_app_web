/**
 * Supported post topics.
 */
export enum PostTopic {
  lifestyle = 'lifestyle',
  travel = 'travel',
  wellness = 'wellness',
  culture = 'culture',
}

/**
 * Human-readable labels associated with each backend-facing post topic value.
 */
export const postTopicLabels: Record<PostTopic, string> = {
  [PostTopic.lifestyle]: 'Lifestyle',
  [PostTopic.travel]: 'Travel',
  [PostTopic.wellness]: 'Wellness',
  [PostTopic.culture]: 'Culture',
};

/**
 * Creates one `PostTopic` from its serialized backend value.
 */
export function fromValue(name: string): PostTopic {
  if (!(Object.values(PostTopic) as Array<string>).includes(name)) {
    throw new Error(`Unknown post topic: ${name}`);
  }

  return name as PostTopic;
}
