import 'server-only';

import { AxiosHeaders, type AxiosInstance } from 'axios';
import { requireRequestSupabaseAccessToken } from '../session/require-request-supabase-access-token';

/**
 * Attaches bearer-token authorization from the current Supabase SSR session to
 * one axios instance used for protected backend requests.
 */
export function attachAuthAxiosInterceptor(axiosInstance: AxiosInstance): void {
  axiosInstance.interceptors.request.use(async (config) => {
    const accessToken = await requireRequestSupabaseAccessToken();

    const headers = AxiosHeaders.from(config.headers);
    headers.set('Authorization', `Bearer ${accessToken}`);
    config.headers = headers;

    return config;
  });
}
