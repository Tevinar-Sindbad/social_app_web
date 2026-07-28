import 'server-only';

import axios from 'axios';
import { FormatException } from '@/core/neutral/errors/serialization-exceptions/format-exception';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import {
  RemoteInvalidResponseException,
  RemoteNetworkException,
  RemoteServerException,
  RemoteUnauthorizedException,
  RemoteUnexpectedException,
} from './remote-data-source-exceptions';

/**
 * Runs one remote data source operation behind a consistent exception
 * boundary.
 */
export async function guardRemoteDataSourceCall<T>(
  call: () => Promise<T>,
): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (axios.isAxiosError<unknown>(error)) {
      if (isNetworkAxiosException(error)) {
        throw new RemoteNetworkException({
          message: error.message || 'Network request failed',
        });
      }

      const responseData = error.response?.data;
      if (responseData == null) {
        throw new RemoteInvalidResponseException({
          message: 'Backend error response body is empty',
        });
      }

      throw parseServerExceptionResponseData(responseData);
    }

    if (
      error instanceof RemoteInvalidResponseException ||
      error instanceof RemoteNetworkException ||
      error instanceof RemoteServerException ||
      error instanceof RemoteUnauthorizedException
    ) {
      throw error;
    }

    if (error instanceof FormatException) {
      throw new RemoteInvalidResponseException(
        { message: error.message },
        { cause: error },
      );
    }

    if (error instanceof Error) {
      throw new RemoteUnexpectedException(
        { message: error.message },
        { cause: error },
      );
    }

    throw new RemoteUnexpectedException({ message: String(error) });
  }
}

/**
 * Parses one backend error response body into a fully populated
 * `ServerException`.
 *
 * The input may already be decoded JSON data or a raw JSON string.
 */
export function parseServerExceptionResponseData(
  data: unknown,
): RemoteServerException {
  const json = readServerExceptionObject(data);

  const source = 'Backend error response';
  const message = JsonReader.readString(json, 'message', source);
  const code = JsonReader.readString(json, 'code', source);
  const statusCode = JsonReader.readInt(json, 'statusCode', source);
  const path = JsonReader.readString(json, 'path', source);
  const timestamp = JsonReader.readDateTime(json, 'timestamp', source);

  return new RemoteServerException({
    message,
    code,
    statusCode,
    path,
    timestamp,
  });
}

function isNetworkAxiosException(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    (error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED' ||
      error.message === 'Network Error')
  );
}

function readServerExceptionObject(data: unknown): Record<string, unknown> {
  try {
    return JsonReader.asObject(data, 'response', 'Backend error response');
  } catch (error) {
    if (error instanceof FormatException) {
      throw new RemoteInvalidResponseException(
        {
          message: 'Backend error response is not a valid JSON object',
        },
        { cause: error },
      );
    }

    throw error;
  }
}
