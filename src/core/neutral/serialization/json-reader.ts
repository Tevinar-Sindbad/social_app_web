import { FormatException } from '@/core/neutral/errors/serialization-exceptions/format-exception';

/**
 * Typed helpers for reading validated values from decoded JSON objects.
 */
export class JsonReader {
  /**
   * Prevents instantiation of this static utility class.
   */
  private constructor() {}

  /**
   * Reads a required string field from `json`.
   *
   * Throws `FormatException` when `field` is missing or is not a non-empty
   * string.
   */
  static readString(
    json: Record<string, unknown>,
    field: string,
    source = 'JSON payload',
  ): string {
    const value = json[field];
    if (typeof value === 'string' && value.length > 0) {
      return value;
    }

    JsonReader.throwInvalidField(field, source);
  }

  /**
   * Reads an optional string field from `json`.
   *
   * Returns `null` when `field` is missing or explicitly `null`. Throws
   * `FormatException` when a present value is not a string.
   */
  static readNullableString(
    json: Record<string, unknown>,
    field: string,
    source = 'JSON payload',
  ): string | null {
    const value = json[field];

    if (value === undefined || value === null) {
      return null;
    }

    if (typeof value === 'string') {
      return value;
    }

    JsonReader.throwInvalidField(field, source);
  }

  /**
   * Reads a required object field from `json`.
   *
   * Throws `FormatException` when `field` is missing or is not a JSON object.
   */
  static readObject(
    json: Record<string, unknown>,
    field: string,
    source = 'JSON payload',
  ): Record<string, unknown> {
    return JsonReader.asObject(json[field], field, source);
  }

  /**
   * Converts `value` to a JSON object map.
   *
   * Throws `FormatException` when `value` is not a JSON object.
   */
  static asObject(
    value: unknown,
    field: string,
    source = 'JSON payload',
  ): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      JsonReader.throwInvalidField(field, source);
    }

    return value as Record<string, unknown>;
  }

  /**
   * Reads a required integer-like field from `json`.
   *
   * Throws `FormatException` when `field` is missing or is not a finite
   * number.
   */
  static readInt(
    json: Record<string, unknown>,
    field: string,
    source = 'JSON payload',
  ): number {
    const value = json[field];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return Math.trunc(value);
    }

    JsonReader.throwInvalidField(field, source);
  }

  /**
   * Reads a required ISO-8601 date-time field from `json`.
   *
   * Throws `FormatException` when `field` is missing, is not a string, or
   * cannot be parsed into a valid date.
   */
  static readDateTime(
    json: Record<string, unknown>,
    field: string,
    source = 'JSON payload',
  ): Date {
    const value = json[field];
    if (typeof value !== 'string') {
      JsonReader.throwInvalidField(field, source);
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      JsonReader.throwInvalidField(field, source);
    }

    return date;
  }

  /**
   * Reads a required array field from `json`.
   *
   * Throws `FormatException` when `field` is missing or is not an array.
   */
  static readList(
    json: Record<string, unknown>,
    field: string,
    source = 'JSON payload',
  ): unknown[] {
    const value = json[field];

    if (Array.isArray(value)) {
      return value;
    }

    JsonReader.throwInvalidField(field, source);
  }

  /**
   * Reads a required list of strings from `json`.
   *
   * Throws `FormatException` when `field` is missing, is not an array, or
   * contains non-string values.
   */
  static readStringList(
    json: Record<string, unknown>,
    field: string,
    source = 'JSON payload',
  ): string[] {
    return JsonReader.readList(json, field, source).map((item) => {
      if (typeof item === 'string') {
        return item;
      }

      JsonReader.throwInvalidField(field, source);
    });
  }

  private static throwInvalidField(field: string, source: string): never {
    throw new FormatException(`${source} has invalid "${field}" field`);
  }
}
