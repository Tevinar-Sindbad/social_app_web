/**
 * Base type for recoverable application failures exposed beyond the data
 * layer.
 *
 * A failure is the user-safe representation of an error condition after
 * low-level exceptions have been mapped into something the rest of the app can
 * reason about. Use `message` for UI copy that can be shown directly to the
 * user.
 */
export abstract class Failure {
  protected constructor(readonly message: string) {}
}
