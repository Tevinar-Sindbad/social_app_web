import { Suspense } from 'react';
import {
  appCardSurfaceClassName,
  appElevatedPanelClassName,
} from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appBodyMediumClassName,
  appHeadlineMediumClassName,
  appLabelSmallClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { UnauthorizedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { PostsWorkspace } from '@/features/post/client/presentation/components/boundaries/posts-workspace';
import { PostMachinesProvider } from '@/features/post/client/presentation/xstate/machines-react-contexts/post-machines.react-context';
import { POST_SLICE_LIMIT } from '@/features/post/neutral/domain/post-slice-limits';
import { GetPostListSliceUseCase } from '@/features/post/server/application/use-cases/get-post-list-slice.usecase';
import { serializePostListSlice } from '@/features/post/neutral/serializers/serialize-post-list-slice';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';
import { ResolveAuthenticatedAppUserProfileUseCase } from '@/shell/server/session/usecases/resolve-authenticated-app-user-profile.use-case';
import { redirect } from 'next/navigation';

/**
 * Protected home page that server-renders the first post slice before handing
 * interactive pagination and creation over to the client.
 */
export default function HomePage() {
  return (
    <Suspense fallback={<ProtectedHomeLoading />}>
      <HomeServer />
    </Suspense>
  );
}

/**
 * Route-owned server bootstrapping for the protected home feed.
 */
async function HomeServer() {
  const authenticatedAppUserProfile = await serverContainer
    .resolve(ResolveAuthenticatedAppUserProfileUseCase)
    .execute();

  if (authenticatedAppUserProfile.isErr()) {
    if (authenticatedAppUserProfile.error instanceof UnauthorizedFailure) {
      redirect(uiRoutes.auth.signIn);
    } else {
      return (
        <PostListBootError
          message={authenticatedAppUserProfile.error.message}
        />
      );
    }
  }

  if (
    authenticatedAppUserProfile.value.kind ===
    'authenticatedAppUserProfileMissing'
  ) {
    redirect(uiRoutes.profile.onboarding);
  }

  const result = await serverContainer
    .resolve(GetPostListSliceUseCase)
    .execute({
      limit: POST_SLICE_LIMIT,
    });

  if (result.isErr()) {
    return <PostListBootError message={result.error.message} />;
  }

  const firstSlice = serializePostListSlice(result.value);

  return (
    <PostMachinesProvider initialPostListSlice={firstSlice}>
      <PostsWorkspace />
    </PostMachinesProvider>
  );
}

function PostListBootError(props: { readonly message: string }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <section className={`${appElevatedPanelClassName} px-6 py-8`}>
        <div className="flex flex-col items-start gap-4">
          <div className="flex flex-col gap-2">
            <p
              className={`${appLabelSmallClassName} font-semibold uppercase tracking-[0.28em]`}
            >
              Unable to load
            </p>
            <h2 className={appHeadlineMediumClassName}>
              The post list is temporarily unavailable
            </h2>
            <p className={appBodyMediumClassName}>{props.message}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProtectedHomeLoading() {
  return (
    <div className="flex w-full flex-col">
      <div className="pb-6">
        <div className="h-13.75 w-32 animate-pulse rounded-[10px] bg-primary-green/25" />
      </div>

      <div className="grid gap-4 pr-5">
        {Array.from({ length: 4 }, (_, index) => (
          <PostCardLoadingCard key={index} />
        ))}
      </div>
    </div>
  );
}

function PostCardLoadingCard() {
  return (
    <div className={`${appCardSurfaceClassName} p-5`}>
      <article className="flex min-h-56 animate-pulse flex-col justify-between gap-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <div className="h-7 w-20 rounded-full border border-foreground/8 bg-primary-background" />
            <div className="h-7 w-24 rounded-full border border-foreground/8 bg-primary-background" />
          </div>

          <div className="flex flex-col gap-2">
            <div className="h-8 w-4/5 rounded-lg bg-foreground/10" />
            <div className="h-4 w-full rounded-lg bg-foreground/8" />
            <div className="h-4 w-11/12 rounded-lg bg-foreground/8" />
            <div className="h-4 w-4/5 rounded-lg bg-foreground/8" />
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 text-[0.9rem]">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="h-4 w-28 rounded-lg bg-foreground/10" />
            <div className="h-4 w-20 rounded-lg bg-foreground/8" />
          </div>
          <div className="h-9 w-24 rounded-full bg-primary-background" />
        </div>
      </article>
    </div>
  );
}
