import 'server-only';

import axios, { type AxiosInstance } from 'axios';
import { requireEnvVariable } from '@/core/server/config/read-env-variable';
import { ServerEnvVariables } from '@/core/server/config/server-env-variables';
import { attachAuthAxiosInterceptor } from '@/features/auth/server/data/network/auth-axios-interceptor';

/**
 * Dependency-injection token for the public server-side axios instance.
 */
export const PUBLIC_SERVER_AXIOS = Symbol('PUBLIC_SERVER_AXIOS');

/**
 * Dependency-injection token for the authenticated server-side axios instance.
 */
export const AUTHED_SERVER_AXIOS = Symbol('AUTHED_SERVER_AXIOS');

/**
 * Creates the public server-side axios instance used by auth endpoints and
 * other unauthenticated backend requests.
 */
export function createPublicServerAxios(): AxiosInstance {
  return axios.create({
    baseURL: trimTrailingSlash(
      requireEnvVariable(ServerEnvVariables.ApiBaseUrl),
    ),
  });
}

/**
 * Creates the authenticated server-side axios instance used by protected
 * backend requests.
 */
export function createAuthedServerAxios(): AxiosInstance {
  const axiosInstance = axios.create({
    baseURL: trimTrailingSlash(
      requireEnvVariable(ServerEnvVariables.ApiBaseUrl),
    ),
  });

  attachAuthAxiosInterceptor(axiosInstance);
  return axiosInstance;
}

/**
 * Removes the trailing slash from one base URL so relative request paths are
 * appended consistently.
 */
function trimTrailingSlash(value: string): string {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}
