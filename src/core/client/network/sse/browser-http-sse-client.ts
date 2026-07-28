'use client';

import 'client-only';

import {
  RouteInvalidResponseException,
  RouteNetworkException,
  RouteRequestException,
  RouteUnexpectedException,
} from '@/core/client/errors/route-data-source-exceptions/route-data-source-exceptions';
import { UnexpectedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { FormatException } from '@/core/neutral/errors/serialization-exceptions/format-exception';
import { parseServerSentEvents } from '@/core/client/network/sse/parse-server-sent-events';
import type { ServerSentEvent } from '@/core/client/network/sse/server-sent-event';

/**
 * Dependency-injection token for the shared browser SSE client.
 */
export const SERVER_SENT_EVENTS_CLIENT = Symbol('SERVER_SENT_EVENTS_CLIENT');

/**
 * Browser SSE client backed by `fetch` so authenticated same-origin streams
 * can be opened without relying on `EventSource`.
 */
export class BrowserHttpSseClient {
  /**
   * Opens one SSE route and yields parsed events until the response ends or
   * the caller aborts the request through `init.signal`.
   */
  async *connect(
    path: string,
    init?: RequestInit,
  ): AsyncIterable<ServerSentEvent> {
    const response = await openServerSentEventsResponse(path, init);

    if (response === null) {
      return;
    }

    const responseBody = await requireServerSentEventsResponseBody(response);

    yield* streamServerSentEvents(responseBody, init?.signal);
  }
}

/**
 * Builds the request headers required by the SSE endpoint while preserving
 * any caller-provided headers.
 */
function buildServerSentEventsHeaders(init?: RequestInit): Headers {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'text/event-stream');
  headers.set('Cache-Control', 'no-cache');
  return headers;
}

/**
 * Opens the SSE HTTP connection and converts transport failures into the
 * route-level exceptions expected by higher layers.
 */
async function openServerSentEventsResponse(
  path: string,
  init?: RequestInit,
): Promise<Response | null> {
  try {
    return await fetch(path, {
      ...init,
      headers: buildServerSentEventsHeaders(init),
      cache: 'no-store',
    });
  } catch (error) {
    if (wasRequestAborted(error, init?.signal)) {
      return null;
    }

    throw createStreamOpenException(error);
  }
}

/**
 * Validates that the SSE response succeeded and exposes a readable body for
 * downstream event parsing.
 */
async function requireServerSentEventsResponseBody(
  response: Response,
): Promise<NonNullable<Response['body']>> {
  if (!response.ok) {
    throw new RouteRequestException({
      status: response.status,
      message: await readServerSentEventsErrorMessage(response),
    });
  }

  if (response.body === null) {
    throw new RouteInvalidResponseException({
      message: 'Server-Sent Events response body is empty.',
    });
  }

  return response.body;
}

/**
 * Iterates through parsed SSE frames and translates parse or transport
 * failures into the route-level exceptions used by the data layer.
 */
async function* streamServerSentEvents(
  responseBody: NonNullable<Response['body']>,
  signal?: AbortSignal | null,
): AsyncIterable<ServerSentEvent> {
  try {
    for await (const event of parseServerSentEvents(responseBody)) {
      if (signal?.aborted) {
        return;
      }

      yield event;
    }
  } catch (error) {
    if (wasRequestAborted(error, signal)) {
      return;
    }

    throw createStreamReadException(error);
  }
}

async function readServerSentEventsErrorMessage(
  response: Response,
): Promise<string> {
  const fallbackMessage = new UnexpectedFailure().message;
  let responseBody: unknown;

  try {
    responseBody = (await response.json()) as unknown;
  } catch {
    return fallbackMessage;
  }

  try {
    const json = JsonReader.asObject(
      responseBody,
      'response',
      'Server-Sent Events error response',
    );

    return (
      JsonReader.readNullableString(
        json,
        'message',
        'Server-Sent Events error response',
      ) ?? fallbackMessage
    );
  } catch {
    return fallbackMessage;
  }
}

/**
 * Detects the abort case where the caller intentionally cancelled the fetch
 * or stream consumption through the provided signal.
 */
function wasRequestAborted(
  error: unknown,
  signal?: AbortSignal | null,
): boolean {
  return isAbortError(error) && signal?.aborted === true;
}

/**
 * Maps failures that occur before the SSE response is established into the
 * transport or unexpected route exceptions expected by callers.
 */
function createStreamOpenException(error: unknown): Error {
  if (isNetworkError(error)) {
    return new RouteNetworkException(
      {
        message:
          error instanceof Error
            ? error.message
            : 'Unable to open the realtime stream.',
      },
      error instanceof Error ? { cause: error } : undefined,
    );
  }

  if (error instanceof Error) {
    return new RouteUnexpectedException(
      { message: error.message },
      { cause: error },
    );
  }

  return new RouteUnexpectedException({
    message: 'Unable to open the realtime stream.',
  });
}

/**
 * Maps failures that occur while parsing or reading the SSE stream into
 * network, invalid-response, or unexpected route exceptions.
 */
function createStreamReadException(error: unknown): Error {
  if (isNetworkError(error)) {
    return new RouteNetworkException(
      {
        message:
          error instanceof Error
            ? error.message
            : 'Realtime stream connection was interrupted.',
      },
      error instanceof Error ? { cause: error } : undefined,
    );
  }

  if (error instanceof FormatException || error instanceof SyntaxError) {
    return new RouteInvalidResponseException(
      { message: error.message },
      { cause: error },
    );
  }

  if (error instanceof Error) {
    return new RouteUnexpectedException(
      { message: error.message },
      { cause: error },
    );
  }

  return new RouteUnexpectedException({
    message: 'Unexpected realtime stream failure.',
  });
}

function isAbortError(error: unknown): error is Error {
  return error instanceof Error && error.name === 'AbortError';
}

function isNetworkError(error: unknown): boolean {
  return (
    error instanceof TypeError ||
    (error instanceof DOMException && error.name !== 'AbortError')
  );
}
