import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs';

const nextConfig: NextConfig = {
  reactCompiler: true,
  typedRoutes: true,
  logging: {
    serverFunctions: false,
  },
};

const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN;

export default withSentryConfig(nextConfig, {
  org: 'tevinar',
  project: 'social_app_web',
  ...(sentryAuthToken === undefined ? {} : { authToken: sentryAuthToken }),

  // Optional but recommended for nicer client stack traces
  widenClientFileUpload: true,

  // Keep Sentry build logs quiet locally, but show them in CI (when
  // app is built in a github workflow).
  silent: !process.env.CI,
});
