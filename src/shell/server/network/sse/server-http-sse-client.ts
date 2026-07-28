import 'server-only';

import {
  RemoteInvalidResponseException,
  RemoteNetworkException,
  RemoteServerException,
} from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import { requireRequestSupabaseAccessToken } from '@/features/auth/server/data/session/require-request-supabase-access-token';

type StructuredStreamErrorFields = Readonly<{
  message?: string;
  code?: string;
  path?: string;
  timestamp?: Date;
}>;

/**
 * Shell-owned HTTP SSE client for upstream realtime streams.
 */
export class ServerHttpSseClient {
  constructor(private readonly baseUrl: string) {}

  /**
   * Opens one upstream SSE response and returns its raw streaming HTTP
   * response unchanged when the backend contract is already the final contract
   * expected by the browser.
   */
  async connectResponse(params: {
    request: Request;
    path: string;
  }): Promise<Response> {
    const accessToken = await requireRequestSupabaseAccessToken();
    const url = `${this.trimTrailingSlash(this.baseUrl)}${params.path}`;
    // SSE is still plain HTTP, so authentication and content negotiation
    // are configured through regular request headers before the request
    // is sent.
    const headers = new Headers({
      Authorization: `Bearer ${accessToken}`,
    });
    // Tell the backend this request expects a Server-Sent Events stream.
    headers.set('Accept', 'text/event-stream');
    // Ask the server and any intermediaries on the request path to treat
    // this as a fresh live stream request rather than a cacheable response.
    headers.set('Cache-Control', 'no-cache');

    let response: Response;

    try {
      response = await fetch(url, {
        method: 'GET',
        headers,
        cache: 'no-store',
        signal: params.request.signal,
      });
    } catch {
      throw new RemoteNetworkException({
        message: 'Unable to open the realtime stream.',
      });
    }

    if (!response.ok) {
      throw await this.readServerSentEventsException(response, url);
    }

    if (response.body === null) {
      throw new RemoteInvalidResponseException({
        message: 'Realtime stream response body is empty.',
      });
    }

    return response;
  }

  /**
   * Normalizes one non-2xx upstream SSE response into the same
   * `ServerException` shape used by the rest of the server data layer.
   * When the upstream body is JSON, it preserves its structured fields.
   */
  private async readServerSentEventsException(
    response: Response,
    url: string,
  ): Promise<RemoteServerException> {
    const fallbackExceptionFields = {
      message: 'Unable to open the realtime stream.',
      code: this.mapStatusCodeToFallbackCode(response.status),
      path: this.readPathname(url),
      timestamp: new Date(),
    };
    const responseText = await response.text();
    const structuredExceptionFields =
      this.readStructuredStreamErrorFields(responseText);
    const message =
      responseText.length > 0 && structuredExceptionFields === null
        ? responseText
        : (structuredExceptionFields?.message ??
          fallbackExceptionFields.message);

    return new RemoteServerException({
      message,
      code: structuredExceptionFields?.code ?? fallbackExceptionFields.code,
      statusCode: response.status,
      path: structuredExceptionFields?.path ?? fallbackExceptionFields.path,
      timestamp:
        structuredExceptionFields?.timestamp ??
        fallbackExceptionFields.timestamp,
    });
  }

  private readStructuredStreamErrorFields(
    responseText: string,
  ): StructuredStreamErrorFields | null {
    if (responseText.length === 0) {
      return null;
    }

    try {
      const parsed = JSON.parse(responseText) as unknown;
      return this.mapStructuredStreamErrorFields(parsed);
    } catch {
      return null;
    }
  }

  private mapStructuredStreamErrorFields(
    parsed: unknown,
  ): StructuredStreamErrorFields {
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }

    const fields: {
      message?: string;
      code?: string;
      path?: string;
      timestamp?: Date;
    } = {};

    if ('message' in parsed && typeof parsed.message === 'string') {
      fields.message = parsed.message;
    }

    if ('code' in parsed && typeof parsed.code === 'string') {
      fields.code = parsed.code;
    }

    if ('path' in parsed && typeof parsed.path === 'string') {
      fields.path = parsed.path;
    }

    if ('timestamp' in parsed && typeof parsed.timestamp === 'string') {
      const parsedTimestamp = new Date(parsed.timestamp);

      if (!Number.isNaN(parsedTimestamp.getTime())) {
        fields.timestamp = parsedTimestamp;
      }
    }

    return fields;
  }

  /**
   * Supplies one stable internal error code when the upstream error payload
   * does not provide a more specific code of its own.
   */
  private mapStatusCodeToFallbackCode(statusCode: number): string {
    switch (statusCode) {
      case 400:
        return 'bad_request';
      case 401:
        return 'unauthorized';
      case 403:
        return 'forbidden';
      case 404:
        return 'not_found';
      default:
        return 'upstream_stream_error';
    }
  }

  /**
   * Extracts the pathname used in error reporting, while falling back to the
   * raw input when the provided value is not a valid absolute URL.
   */
  private readPathname(url: string): string {
    try {
      return new URL(url).pathname;
    } catch {
      return url;
    }
  }

  private trimTrailingSlash(value: string): string {
    return value.endsWith('/') ? value.slice(0, -1) : value;
  }
}
