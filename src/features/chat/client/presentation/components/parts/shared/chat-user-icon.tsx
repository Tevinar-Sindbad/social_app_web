import 'client-only';

import { User } from 'lucide-react';

/**
 * Generic person marker used across chat surfaces instead of per-user avatars.
 */
export function ChatUserIcon(props?: { readonly size?: 'md' | 'lg' }) {
  const sizeClassName = props?.size === 'lg' ? 'h-12 w-12' : 'h-11 w-11';
  const iconSize = props?.size === 'lg' ? 20 : 18;

  return (
    <div
      className={`flex ${sizeClassName} shrink-0 items-center justify-center rounded-full border border-foreground/8 bg-primary-background/60 text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]`}
    >
      <User size={iconSize} />
    </div>
  );
}
