import Image from 'next/image';
import { notFound } from 'next/navigation';
import { appElevatedPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appBodyMediumClassName,
  appHeadlineMediumClassName,
  appLabelSmallClassName,
  appTitleMediumClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { NotFoundFailure } from '@/core/neutral/errors/failures/generic-failures';
import { postTopicLabels } from '@/features/post/neutral/domain/value-objects/post-topic';
import { formatToDay } from '@/core/neutral/ui/format-date';
import { calculateReadingTimeMinutes } from '@/features/post/neutral/presentation/text/calculate_reading_time';
import { GetPostByIdUseCase } from '@/features/post/server/application/use-cases/get-post-by-id.usecase';
import { apiRoutes } from '@/shell/neutral/routes-contracts/api-routes';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

type PostViewerPageProps = Readonly<{
  params: Promise<{
    postId: string;
  }>;
}>;

/**
 * Server-rendered post detail page keyed only by the stable route identifier.
 */
export default async function PostViewerPage(props: PostViewerPageProps) {
  const { postId } = await props.params;
  const result = await serverContainer.resolve(GetPostByIdUseCase).execute({
    postId,
  });

  if (result.isErr()) {
    if (result.error instanceof NotFoundFailure) {
      // Renders the route not-found.tsx
      notFound();
    }

    return (
      <div
        className={`${appElevatedPanelClassName} mx-auto flex w-full max-w-3xl flex-col gap-5 px-8 py-10`}
      >
        <p
          className={`${appLabelSmallClassName} font-semibold uppercase tracking-[0.28em]`}
        >
          Post viewer
        </p>
        <h1 className={appHeadlineMediumClassName}>Failed to load post</h1>
        <p className={appBodyMediumClassName}>{result.error.message}</p>
      </div>
    );
  }

  const post = result.value;

  return (
    <div className="app-scrollbar-secondary flex min-h-0 flex-1 flex-col overflow-y-auto pr-5">
      <article className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <section className={`${appElevatedPanelClassName} overflow-hidden`}>
          <div className="flex flex-col gap-5 px-6 py-7 sm:px-8 sm:py-8">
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

            <div className="flex flex-col gap-3">
              <h1 className={appTitleMediumClassName}>{post.title}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-dark-foreground">
                <span className="font-medium text-foreground">
                  By {post.posterName}
                </span>
                <span>
                  {formatToDay(post.updatedAt)} .{' '}
                  {calculateReadingTimeMinutes(post.content)} min
                </span>
              </div>
            </div>

            <div className="relative h-72 overflow-hidden rounded-[18px] border border-foreground/6 bg-primary-background sm:h-96">
              <Image
                fill
                priority
                src={apiRoutes.post.image(post.id)}
                alt={post.title}
                sizes="(min-width: 1024px) 896px, 100vw"
                className="object-cover"
                unoptimized={true}
                // The image is served from the backend, so we don't need Next.js optimization, which would
                // fetch the image from server-side instead of the client-side, which is unnecessary and adds latency.
              />
            </div>

            <p className="whitespace-pre-wrap text-base leading-8 text-muted-foreground">
              {post.content}
            </p>
          </div>
        </section>
      </article>
    </div>
  );
}
