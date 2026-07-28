'use client';

import 'client-only';

import axios, { type AxiosInstance } from 'axios';

/**
 * Dependency-injection token for the browser axios instance that calls Next.js
 * route handlers.
 */
export const ROUTE_HANDLER_AXIOS = Symbol('ROUTE_HANDLER_AXIOS');

/**
 * Creates the browser axios instance used to call same-origin Next.js route
 * handlers.
 */
export function createRouteHandlerAxios(): AxiosInstance {
  return axios.create({
    headers: {
      Accept: 'application/json',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
    },
  });
}
