import 'client-only';

/**
 * SSE event type used by the backend to keep otherwise idle realtime streams
 * active across intermediaries.
 */
export const SERVER_SENT_EVENTS_HEARTBEAT_EVENT_TYPE = 'heartbeat';

/**
 * One parsed Server-Sent Events frame.
 */
export type ServerSentEvent = Readonly<{
  type: string | null;
  id: string | null;
  data: Readonly<Record<string, unknown>>;
}>;

/**
 * Returns whether the parsed SSE frame is a transport heartbeat that feature
 * consumers should ignore.
 *
 * @param event Parsed SSE frame.
 * @returns True when the event is a heartbeat frame.
 */
export function isHeartbeatServerSentEvent(event: ServerSentEvent): boolean {
  return event.type === SERVER_SENT_EVENTS_HEARTBEAT_EVENT_TYPE;
}
