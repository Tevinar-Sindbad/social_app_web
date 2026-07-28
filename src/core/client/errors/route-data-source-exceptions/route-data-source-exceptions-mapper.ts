'use client';

import 'client-only';

import axios from 'axios';
import { UnexpectedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { FormatException } from '@/core/neutral/errors/serialization-exceptions/format-exception';
import {
  RouteInvalidResponseException,
  RouteNetworkException,
  RouteRequestException,
  RouteUnexpectedException,
} from './route-data-source-exceptions';

/**
 * Runs one browser route-data-source call behind a consistent exception
 * boundary.
 */
export async function guardRouteDataSourceCall<T>(
  call: () => Promise<T>,
): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (axios.isAxiosError<unknown>(error)) {
      if (isNetworkAxiosException(error)) {
        throw new RouteNetworkException({
          message: error.message || 'Network request failed',
        });
      }

      if (error.response !== undefined) {
        throw new RouteRequestException({
          status: error.response.status,
          message: readRouteErrorMessage(error.response.data),
        });
      }

      throw new RouteUnexpectedException(
        { message: error.message || 'Unexpected route request failure' },
        { cause: error },
      );
    }

    if (
      error instanceof RouteInvalidResponseException ||
      error instanceof RouteNetworkException ||
      error instanceof RouteRequestException ||
      error instanceof RouteUnexpectedException
    ) {
      throw error;
    }

    if (error instanceof FormatException) {
      throw new RouteInvalidResponseException(
        { message: error.message },
        { cause: error },
      );
    }

    if (error instanceof Error) {
      throw new RouteUnexpectedException(
        { message: error.message },
        { cause: error },
      );
    }

    throw new RouteUnexpectedException({ message: String(error) });
  }
}

function isNetworkAxiosException(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    (error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED' ||
      error.message === 'Network Error')
  );
}

function readRouteErrorMessage(data: unknown): string {
  const fallbackMessage = new UnexpectedFailure().message;

  if (typeof data === 'string') {
    return data.length === 0 ? fallbackMessage : data;
  }

  try {
    const json = JsonReader.asObject(data, 'response', 'Route error response');
    return (
      JsonReader.readNullableString(json, 'message', 'Route error response') ??
      fallbackMessage
    );
  } catch {
    return fallbackMessage;
  }
}
