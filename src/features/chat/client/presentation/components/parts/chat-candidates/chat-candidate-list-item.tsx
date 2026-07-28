import 'client-only';

import { Check } from 'lucide-react';
import { appLabelMediumClassName } from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { ChatUserIcon } from '@/features/chat/client/presentation/components/parts/shared/chat-user-icon';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * One selectable chat candidate row in the create-chat-flow rail.
 */
export function ChatCandidateListItem(props: {
  readonly candidate: ChatUserSummary;
  readonly isSelected: boolean;
  readonly onToggle: (candidate: ChatUserSummary) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => props.onToggle(props.candidate)}
      aria-pressed={props.isSelected}
      className={`cursor-pointer flex w-full items-center gap-3 rounded-[18px] px-4 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green ${
        props.isSelected
          ? 'bg-primary-background/55 ring-1 ring-primary-green/30'
          : 'hover:bg-primary-background/35'
      }`}
    >
      <ChatUserIcon />

      <div className="min-w-0 flex-1">
        <p className={`truncate ${appLabelMediumClassName}`}>
          {props.candidate.name}
        </p>
      </div>

      <span
        aria-hidden="true"
        className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
          props.isSelected
            ? 'border-primary-green bg-primary-green text-primary-background'
            : 'border-foreground/10 bg-primary-background/45 text-transparent'
        }`}
      >
        <Check size={13} strokeWidth={3} />
      </span>
    </button>
  );
}
