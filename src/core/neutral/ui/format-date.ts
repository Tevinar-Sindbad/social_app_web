function dateOnly(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

/**
 * Returns whether two dates represent the same calendar day.
 */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Formats one date into `Today`, `Yesterday`, or a calendar date label.
 */
export function formatToDay(dateTime: Date): string {
  const now = new Date();
  const today = dateOnly(now);
  const yesterday = dateOnly(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1),
  );
  const value = dateOnly(dateTime);

  if (isSameDay(value, today)) {
    return 'Today';
  }

  if (isSameDay(value, yesterday)) {
    return 'Yesterday';
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateTime);
}

/**
 * Formats one date into a 24-hour clock string.
 */
export function formatToHour(dateTime: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(dateTime);
}
