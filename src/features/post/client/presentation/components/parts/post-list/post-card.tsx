import 'client-only';

import Link from 'next/link';
import { appLabelSmallClassName } from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { appCardSurfaceClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import { postTopicLabels } from '@/features/post/neutral/domain/value-objects/post-topic';
import { formatToDay } from '@/core/neutral/ui/format-date';
import { calculateReadingTimeMinutes } from '@/features/post/neutral/presentation/text/calculate_reading_time';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';

type PostCardProps = {
  readonly post: Post;
};

/**
 * Summary card for one post in the main list.
 */
export function PostCard({ post }: PostCardProps) {
  return (
    <Link
      href={uiRoutes.post.byId(post.id)}
      className={`${appCardSurfaceClassName} group block p-5 text-foreground transition hover:-translate-y-0.5 hover:border-primary-green/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green`}
    >
      <article className="flex min-h-56 flex-col justify-between gap-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {post.topics.map((topic) => (
              <span
                key={`${post.id}-${topic}`}
                className={`inline-flex items-center justify-center rounded-full border border-foreground/8 bg-primary-background px-3 py-1.75 font-semibold tracking-[0.08em] ${appLabelSmallClassName}`}
              >
                {postTopicLabels[topic]}
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-[1.375rem] leading-tight font-bold text-foreground transition group-hover:text-muted-foreground">
              {post.title}
            </h2>
            <p className="line-clamp-3 text-[0.95rem] leading-[1.65] text-muted-foreground">
              {post.content}
            </p>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 text-[0.9rem] text-dark-foreground">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate font-medium text-foreground">
              {post.posterName}
            </span>
            <span>{formatToDay(post.createdAt)}</span>
          </div>
          <span className="shrink-0 rounded-full bg-primary-background px-3 py-2 font-medium text-foreground">
            {calculateReadingTimeMinutes(post.content)} min read
          </span>
        </div>
      </article>
    </Link>
  );
}
