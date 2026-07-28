# Social App Web

[![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=Tevinar-Sindbad_social_app_web&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Tevinar-Sindbad_social_app_web)

A Next.js web application demo using a custom NestJS API and Supabase Auth (both present in `social_app_backend` repository).

## 1. Overview

Social App Web currently covers four main capabilities:

- email/password authentication with Supabase Auth and email confirmation
- profile onboarding after the first authenticated session
- post publishing with image upload, cursor-paginated feed, and detail reads
- chats with cursor-paginated reads and server-pushed SSE updates

The repository is intended as a technical codebase organized around explicit
architectural boundaries.

Learn more about architecture in [architecture.md](./architecture.md).

## 2. Visual Overview

<p align="center">
  <img
    src="./readme-assets/post-workspace.png"
    width="33%"
    alt="Post workspace"
  />
  <img
    src="./readme-assets/post-detail.png"
    width="33%"
    alt="Post detail page"
  />
  <img
    src="./readme-assets/chat-workspace.png"
    width="33%"
    alt="Chat workspace"
  />
</p>

## 3. Tech Stack

- TypeScript / React / Next.js
- Custom Nest backend API with Supabase Auth
- XState-based client interaction state
- Sentry for browser and server monitoring

## 4. CI

`.github/workflows/quality-checks.yml` runs on pull requests and pushes to
`main`. It verifies formatting, static analysis, type checks, tests with
coverage, SonarQube analysis, and a production build.

## 5. Testing

The repository currently includes a small set of representative tests as the
initial testing reference for this architecture.

Current examples exist in:

- `src/features/profile/**`
- `src/app/**`

These tests are meant to demonstrate the intended approach for:

- unit tests
- framework/glue tests

See [architecture.md](./architecture.md) for the full testing strategy.

## 6. Getting Started

### Prerequisites

You need:

- Node.js
- npm

The repository defines the expected Node and npm versions in
[`package.json`](./package.json). npm enforces these through
[`engine-strict=true` in `.npmrc`](./.npmrc), CI reads the Node version from
`package.json`, and [`nvm use`](./.nvmrc) can switch your local shell to the
tracked Node version. Use the same Node and npm versions locally to avoid
CI/local mismatches in dependency resolution, linting, tests, and builds.

### Installation

```bash
git clone https://github.com/Tevinar-Sindbad/social_app_web.git
cd social_app_web
nvm use
npm install
```

### Local Setup

Create your local environment file:

```bash
cp .env.example .env.local
```

`social_app_web` uses `.env.local` because that is the idiomatic local
environment file for Next.js on Vercel, which is the intended deployment
target for this project.

In [.env.local](.env.local) replace current value of
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` with the real publishable key of the local Supabase project tracked in
[`social_app_backend`](../social_app_backend/README.md). You will find the procedure to get it in section "Create local configuration one time".

### Start the application (VS Code version)

This repository includes ready-to-use launch configurations in
[.vscode/launch.json](./.vscode/launch.json).

Start the local backend and Supabase stack from
[`social_app_backend`](../social_app_backend/README.md), then launch one of these configurations from
VS Code:

- `Next.js: debug mode with local backend`
- `Next.js: production mode with local backend`

### Start the application (manually)

Start the local backend and Supabase stack from
[`social_app_backend`](../social_app_backend/README.md), then run social_app_web development server:

```bash
npm run dev
```

Open: `http://localhost:3001`

### Test email verification

Open Mailpit in your browser:

```text
http://127.0.0.1:54324
```

Open the new email and click the confirmation link in the browser. The web app will handle the callback automatically.
