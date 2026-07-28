/**
 * Raised when decoded structured data does not match the expected format.
 */
export class FormatException extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'FormatException';
  }
}
