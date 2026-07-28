import 'client-only';

import {
  EventSourceParserStream,
  type EventSourceMessage,
} from 'eventsource-parser/stream';

import type { ServerSentEvent } from '@/core/client/network/sse/server-sent-event';
import { JsonReader } from '../../../neutral/serialization/json-reader';

/**
 * Parses one UTF-8 SSE byte stream into discrete event frames.
 */
export async function* parseServerSentEvents(
  body: ReadableStream<BufferSource>,
): AsyncIterable<ServerSentEvent> {
  const eventStream = body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream({ onError: 'terminate' }));
  const reader = eventStream.getReader();

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        return;
      }

      yield deserializeServerSentEvent(value);
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Converts the parser library event shape into the app-level SSE event shape
 * and decodes the JSON payload carried by the `data:` field.
 */
function deserializeServerSentEvent(
  message: EventSourceMessage,
): ServerSentEvent {
  const parsedData = JSON.parse(message.data) as unknown;
  return {
    type: message.event ?? null,
    id: message.id ?? null,
    data: JsonReader.asObject(
      parsedData,
      'EventSourceMessage.data',
      'Server-Sent Event payload',
    ),
  };
}
