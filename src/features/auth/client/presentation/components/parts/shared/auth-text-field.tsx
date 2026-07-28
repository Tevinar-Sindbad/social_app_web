import 'client-only';

/**
 * Shared labeled text field for auth and profile forms.
 */
export function AuthTextField(
  props: Readonly<{
    label: string;
    name: string;
    type: 'email' | 'password' | 'text';
    autoComplete: string;
    placeholder: string;
    disabled?: boolean;
  }>,
) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-base font-medium text-foreground">
        {props.label}
      </span>
      <input
        required
        id={props.name}
        name={props.name}
        type={props.type}
        autoComplete={props.autoComplete}
        placeholder={props.placeholder}
        disabled={props.disabled ?? false}
        className="min-h-13.75 rounded-[10px] border-[3px] border-secondary-background bg-primary-background px-5 text-foreground outline-none transition placeholder:text-dark-foreground focus:border-primary-green disabled:cursor-not-allowed disabled:opacity-70"
      />
    </label>
  );
}
