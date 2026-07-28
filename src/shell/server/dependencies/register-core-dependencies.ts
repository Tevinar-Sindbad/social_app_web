import 'server-only';

import { requireEnvVariable } from '@/core/server/config/read-env-variable';
import { ServerEnvVariables } from '@/core/server/config/server-env-variables';
import { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import { ServerHttpSseClient } from '@/shell/server/network/sse/server-http-sse-client';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import {
  AUTHED_SERVER_AXIOS,
  createAuthedServerAxios,
  createPublicServerAxios,
  PUBLIC_SERVER_AXIOS,
} from './axios-factories';

/**
 * Registers shell-level server infrastructure shared across features.
 */
export function registerCoreDependencies(serverContainer: DependencyContainer) {
  serverContainer.register(PinoAppLogger, {
    useFactory: instanceCachingFactory(() => new PinoAppLogger()),
  });

  serverContainer.register(PUBLIC_SERVER_AXIOS, {
    useFactory: instanceCachingFactory(() => createPublicServerAxios()),
  });

  serverContainer.register(AUTHED_SERVER_AXIOS, {
    useFactory: instanceCachingFactory(() => createAuthedServerAxios()),
  });

  serverContainer.register(ServerHttpSseClient, {
    useFactory: instanceCachingFactory(
      () =>
        new ServerHttpSseClient(
          requireEnvVariable(ServerEnvVariables.ApiBaseUrl),
        ),
    ),
  });
}
