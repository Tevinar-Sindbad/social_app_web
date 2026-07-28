'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { LogOut } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { appSecondaryActionButtonClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { appSegmentedControlSurfaceClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import { appTitleSmallClassName } from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { useSignOutCoordinator } from '@/shell/client/session/xstate/machine-coordinators/use-sign-out.coordinator';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';

/**
 * Protected-route header with top-level section navigation and session actions.
 */
export function ProtectedHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useSignOutCoordinator({
    onSignedOut: () => {
      router.replace(uiRoutes.auth.signIn);
    },
  });
  const isPostsSectionActive =
    pathname === uiRoutes.home || pathname.startsWith('/posts');
  const isChatsSectionActive = pathname.startsWith('/chats');

  return (
    <header className="flex flex-col gap-6">
      <h1 className={appTitleSmallClassName}>Social App</h1>
      <div className="flex justify-between items-center">
        <nav
          aria-label="App sections"
          className={appSegmentedControlSurfaceClassName}
        >
          <SectionLink
            href={uiRoutes.home}
            isActive={isPostsSectionActive}
            label="Posts"
          />
          <SectionLink
            href={uiRoutes.chat.workspace}
            isActive={isChatsSectionActive}
            label="Chats"
          />
        </nav>
        <div className="flex flex-col items-end gap-2">
          <button
            disabled={signOut.uiState.isLoading}
            type="button"
            onClick={() => signOut.eventSenders.submitSignOut()}
            className={`${appSecondaryActionButtonClassName} min-h-11 px-4`}
          >
            <LogOut size={16} />
            {signOut.uiState.isLoading ? 'Signing out...' : 'Sign out'}
          </button>
          <div role="alert" className="text-sm text-error">
            {signOut.uiState.errorMessage}
          </div>
        </div>
      </div>
    </header>
  );
}

function SectionLink(props: {
  readonly href: Route;
  readonly isActive: boolean;
  readonly label: string;
}) {
  return (
    <Link
      href={props.href}
      aria-current={props.isActive ? 'page' : undefined}
      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green ${
        props.isActive
          ? 'bg-primary-green font-semibold text-primary-background'
          : 'font-medium text-muted-foreground hover:bg-foreground/4 hover:text-foreground'
      }`}
    >
      {props.label}
    </Link>
  );
}
