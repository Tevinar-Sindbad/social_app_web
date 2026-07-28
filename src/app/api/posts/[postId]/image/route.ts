import { NextResponse } from 'next/server';
import {
  ForbiddenFailure,
  NetworkFailure,
  NotFoundFailure,
  UnauthorizedFailure,
  ValidationFailure,
  type Failure,
} from '@/core/neutral/errors/failures/generic-failures';
import { GetPostImageRedirectLocationUseCase } from '@/features/post/server/application/use-cases/get-post-image-redirect-location.usecase';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Same-origin image route that resolves the authenticated backend redirect for
 * one post image before handing the browser a signed public URL.
 *
 * @param _request Incoming HTTP request. The route currently reads only the
 * dynamic path segment and ignores the request body and query string.
 * @param props Dynamic route props container.
 * @param props.params Awaited dynamic route params that must provide the
 * target `postId`.
 * @returns Redirect response to the resolved signed image URL, or an empty
 * response with the mapped failure status code.
 */
export async function GET(
  _request: Request,
  props: {
    params: Promise<{
      postId: string;
    }>;
  },
): Promise<Response> {
  const { postId } = await props.params;
  const result = await serverContainer
    .resolve(GetPostImageRedirectLocationUseCase)
    .execute({
      postId,
    });

  if (result.isErr()) {
    return new NextResponse(null, {
      status: mapFailureToStatusCode(result.error),
    });
  }

  return NextResponse.redirect(result.value, 307);
}

function mapFailureToStatusCode(failure: Failure): number {
  if (failure instanceof ValidationFailure) {
    return 400;
  }

  if (failure instanceof UnauthorizedFailure) {
    return 401;
  }

  if (failure instanceof ForbiddenFailure) {
    return 403;
  }

  if (failure instanceof NotFoundFailure) {
    return 404;
  }

  if (failure instanceof NetworkFailure) {
    return 502;
  }

  return 500;
}
