import { type NextRequest, NextResponse } from 'next/server';
import { authErrorCodes } from '@/features/auth/neutral/callback-contracts/auth-error-codes';
import { authSearchParams } from '@/features/auth/neutral/callback-contracts/auth-search-params';
import { ExpiredAuthCallbackFailure } from '@/features/auth/server/application/failures/auth-failures';
import { CompleteAuthCallbackUseCase } from '@/features/auth/server/application/use-cases/complete-auth-callback.use-case';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Completes the Supabase email-confirmation callback and returns the final
 * user-facing redirect.
 *
 * @param request Incoming browser navigation request containing either a
 * temporary auth `code` or auth error query parameters.
 * @returns Redirect response to the next user-facing auth page or home route,
 * with any session cookies persisted by the server-side Supabase callback
 * exchange when it succeeds.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const errorCode = requestUrl.searchParams.get('error_code');

  // Handle the case where the callback route was hit but there is no callback payload at all.
  // This case is happening when user opens /auth/callback manually. Therefore, it does not need
  // to be handled by repository layer.
  if (code === null && errorCode === null) {
    return NextResponse.redirect(
      new URL(uiRoutes.auth.signIn, requestUrl.origin),
    );
  }

  const result = await serverContainer
    .resolve(CompleteAuthCallbackUseCase)
    .execute({
      code,
      errorCode,
    });

  // This callback route does not return JSON for client code to inspect.
  // It returns a redirect, and the browser follows that redirect immediately.
  // Therefore, when the callback fails, the next page must recover the error
  // context from something serializable in the redirect target URL. That's why
  // we use query params here.
  if (result.isErr()) {
    return NextResponse.redirect(
      buildSignInRedirectUrl(
        requestUrl,
        result.error instanceof ExpiredAuthCallbackFailure
          ? authErrorCodes.emailConfirmationExpired
          : authErrorCodes.authCallbackFailed,
      ),
    );
  }

  return NextResponse.redirect(new URL(uiRoutes.home, requestUrl.origin));
}

function buildSignInRedirectUrl(requestUrl: URL, errorCode: string): URL {
  const signInUrl = new URL(uiRoutes.auth.signIn, requestUrl.origin);
  // The sign-in page reads this query parameter and translates the stable
  // error code back into the initial user-facing message to display.
  signInUrl.searchParams.set(authSearchParams.error, errorCode);

  return signInUrl;
}
