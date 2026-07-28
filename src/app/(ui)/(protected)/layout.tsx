import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { appScreenShellClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';
import { ResolveAuthenticatedAppUserSessionUseCase } from '@/shell/server/session/usecases/resolve-authenticated-app-user-session.use-case';
import { SignOutProvider } from '@/shell/client/session/xstate/machines-react-contexts/sign-out.react-context';
import { ProtectedHeader } from './_components/protected-header';

type ProtectedLayoutProps = Readonly<{
  children: ReactNode;
}>;

// Next.js reads this reserved export to configure the whole protected route
// segment as request-bound. This layout checks the current session from
// cookies, so static prerendering is not valid here.
export const dynamic = 'force-dynamic';

/**
 * Request-bound layout guarding the protected UI segment and redirecting
 * unauthenticated requests before protected content renders.
 */
export default async function ProtectedLayout({
  children,
}: ProtectedLayoutProps) {
  // Guard the protected route segment before any page content renders.
  // This server-side auth check is separate from the backend axios
  // interceptor, which only runs later when protected backend requests are
  // actually sent.
  const result = await serverContainer
    .resolve(ResolveAuthenticatedAppUserSessionUseCase)
    .execute();

  // If the current server request has no valid authenticated Supabase claims,
  // redirect immediately instead of letting protected UI render and fail
  // later.
  if (result.isErr() || result.value.kind === 'unauthenticatedAppUserSession') {
    redirect(uiRoutes.auth.signIn);
  }

  return (
    <div className={appScreenShellClassName}>
      <div className="mx-auto flex h-[calc(100dvh-3rem)] w-full max-w-6xl flex-col gap-6 overflow-hidden px-3">
        <SignOutProvider>
          <ProtectedHeader />
        </SignOutProvider>
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden pl-2">
          {children}
        </main>
      </div>
    </div>
  );
}
