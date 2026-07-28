import 'client-only';

import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import {
  BrowserHttpSseClient,
  SERVER_SENT_EVENTS_CLIENT,
} from '@/core/client/network/sse/browser-http-sse-client';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import {
  createRouteHandlerAxios,
  ROUTE_HANDLER_AXIOS,
} from './axios-factories';

/**
 * Registers shell-level client infrastructure shared across features.
 */
export function registerCoreDependencies(clientContainer: DependencyContainer) {
  clientContainer.register(SERVER_SENT_EVENTS_CLIENT, {
    useFactory: instanceCachingFactory(() => new BrowserHttpSseClient()),
  });

  clientContainer.register(ROUTE_HANDLER_AXIOS, {
    useFactory: instanceCachingFactory(() => createRouteHandlerAxios()),
  });

  clientContainer.register(ClientAppLogger, {
    useFactory: instanceCachingFactory(() => new ClientAppLogger()),
  });
}
