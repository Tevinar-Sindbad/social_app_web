import { appScreenShellClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import { SignUpForm } from '@/features/auth/client/presentation/components/boundaries/sign-up/sign-up-form';

/**
 * Public sign-up page.
 */
export default function SignUpPage() {
  return (
    <main
      className={`${appScreenShellClassName} flex items-center justify-center`}
    >
      <SignUpForm />
    </main>
  );
}
