import 'client-only';

import { appPrimaryActionButtonClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { Loader } from '@/core/neutral/ui/loader';

/**
 * Primary auth button shared by auth and profile forms.
 */
export function AuthGradientButton(
  props: Readonly<{
    buttonText: string;
    disabled: boolean;
  }>,
) {
  return (
    <button
      aria-busy={props.disabled}
      disabled={props.disabled}
      type="submit"
      className={`${appPrimaryActionButtonClassName} min-h-13.75 w-full px-5`}
    >
      {props.disabled ? (
        <>
          <Loader className="text-primary-background" size={20} />
          <span>{props.buttonText}</span>
        </>
      ) : (
        props.buttonText
      )}
    </button>
  );
}
