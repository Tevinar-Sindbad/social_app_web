import { LoaderCircle } from 'lucide-react';

type LoaderProps = Readonly<{
  className?: string;
  size?: number;
  strokeWidth?: number;
}>;

/**
 * Shared spinner used for pending UI states.
 */
export function Loader(props: LoaderProps) {
  return (
    <LoaderCircle
      size={props.size ?? 24}
      strokeWidth={props.strokeWidth ?? 2.25}
      className={`animate-spin text-foreground${
        props.className === undefined ? '' : ` ${props.className}`
      }`}
    />
  );
}
