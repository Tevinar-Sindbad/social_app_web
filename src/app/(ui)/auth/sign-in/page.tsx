import { appScreenShellClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import { mapAuthCallbackErrorCodeToMessage } from '@/features/auth/client/domain/failures/map-auth-callback-error-code-to-message';
import { SignInForm } from '@/features/auth/client/presentation/components/boundaries/sign-in/sign-in-form';
import { authSearchParams } from '@/features/auth/neutral/callback-contracts/auth-search-params';

type SearchParamValue = string | string[] | undefined;

type SignInPageProps = Readonly<{
  searchParams: Promise<Record<string, SearchParamValue>>;
}>;

/**
 * Public sign-in page and callback failure recovery entrypoint.
 */
export default async function SignInPage({ searchParams }: SignInPageProps) {
  const resolvedSearchParams = await searchParams;
  const errorCode = readStringSearchParam(
    resolvedSearchParams[authSearchParams.error],
  );
  const initialErrorMessage = mapAuthCallbackErrorCodeToMessage(errorCode);

  return (
    <main
      className={`${appScreenShellClassName} flex items-center justify-center`}
    >
      <SignInForm
        key={initialErrorMessage ?? 'no-auth-callback-error'}
        initialErrorMessage={initialErrorMessage}
      />
    </main>
  );
}

function readStringSearchParam(
  value: string | string[] | undefined,
): string | null {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value) && value.length > 0) {
    return value[0] ?? null;
  }

  return null;
}
