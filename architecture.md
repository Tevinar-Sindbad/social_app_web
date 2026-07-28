# Architecture

This document defines the project structure, the responsibilities of each
module, and the practical rules used to keep `social_app_web` maintainable as
it grows.

## 1. Goals

The architecture is designed to provide:

- clear ownership of code
- explicit boundaries between route entrypoints, app orchestration,
  feature-owned logic, and shared technical code
- low coupling between features
- predictable data flow across client and server runtimes
- scalability without widespread rewrites

### Layer Consistency Rule

The layers of this architecture are mandatory because they provide consistency
across features.

Even when one layer is only a thin pass-through for a specific feature today,
it should still exist if it belongs to the reference architecture.

That consistency gives three benefits:

- it keeps code navigation predictable from one feature to another
- it keeps dependency direction explicit, so it stays obvious which layer
  should call which other layer
- it leaves room for future logic to be added in the correct place without
  reshuffling the structure later

---

## 2. Responsibilities by Module

### `src/core/`

Purpose:

- passive, feature-agnostic technical building blocks

Typical contents:

- environment and configuration helpers
- shared errors and generic failure abstractions
- generic UI primitives and formatting helpers
- shared Tailwind class-name tokens
- generic use-case interfaces
- shared logging and serialization helpers

Must not contain:

- feature-specific business concepts
- feature-specific use cases
- app-level orchestration
- route or session composition

Rule:

- code in `core/` should still make sense if all features were removed

### `src/app/`

Purpose:

- Next route entrypoints and route composition

Typical contents:

- `layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`
- route handlers, including callback routes and `api/**` HTTP endpoints
- route groups
- route-level redirects

Must not contain:

- reusable business orchestration
- repository implementations
- large long-lived client interaction state

Rules:

- `app/` is server-first by default
- `app/` contains both the UI route tree and the HTTP route tree
- keep `app/` files thin
- pages, layouts, and route handlers should delegate business work to `shell/`
  or
  `features/*/server/`
- route-specific server rendering and route-owned server UI composition belong
  in `app/**`, not in `features/*/server/**`
- `app/` may call feature client boundaries, but not deep client internals

### `src/shell/`

Purpose:

- app-wide orchestration above one single feature

Typical contents:

- dependency wiring
- app-wide session composition
- route contracts
- shared client/server dependency roots

Must not contain:

- business logic owned by one single feature
- arbitrary deep feature internals without a clear app-wide reason

Rule:

- `shell/` coordinates features, but is not itself a business layer

In this project, app-wide coordination is centered on:

- `shell/client/dependencies/` for client dependency wiring
- `shell/server/dependencies/` for server dependency wiring
- `shell/server/session/` for app-global session resolution
- `shell/neutral/routes-contracts/` for shared route contracts

### `src/features/*/neutral/`

Purpose:

- feature-owned code shared safely across runtimes (Next.js client and Next.js server)

Typical contents:

- domain objects like entities, value objects and read models
- DTOs
- shared serializers when they are genuinely runtime-neutral

Must not contain:

- runtime-specific orchestration
- client hooks or UI state
- server request-bound logic

Rule:

- keep code in `neutral/` only when both runtimes can use it safely without
  behavior changes

### `src/features/*/client/`

Purpose:

- browser-only part of a feature

Typical contents:

- `data/`
- `domain/`
- `presentation/`

Must not contain:

- server request-bound code
- backend-owned business authority

Current runtime markers:

- regular client runtime files should use `import 'client-only';`
- true client React entry boundaries should use `'use client';`

#### `client/data/`

Purpose:

- browser-side implementations of domain contracts and transport details

Typical contents:

- repository implementations
- route-handler, Supabase, or SSE data sources
- transport deserializers and other DTO mapping helpers

Rules:

- `data/` translates technical transport concerns into stable domain-facing
  results and failures
- `data/` may know about HTTP, query strings, event streams, `FormData`, and
  browser APIs
- those details should not leak upward into presentation or client use cases

Sub-layers:

- `data/repositories/`
  - implements the repository contracts declared in `domain/repositories/`
- `data/sources/`
  - performs raw browser transport or persistence work such as route-handler
    calls, Supabase calls, or SSE subscriptions
- optional `data/deserializers/`
  - normalizes transport payloads into neutral or domain models. If these deserializers are used by server too, they should be in `neutral/` layer

#### `client/domain/`

Purpose:

- client-side behavioral boundary between UI orchestration and transport

Typical contents:

- use cases
- repository contracts
- client-side failure, result, and event contracts
- UX-oriented validation helpers

Rules:

- client `domain/` is the client-side behavioral boundary of the feature
- these client rules exist for UX, orchestration, and local interaction rules
- they are not the final authoritative business rules
- the real authoritative business rules remain in the backend

Sub-layers:

- `domain/use-cases/`
  - coordinates one user-facing feature operation from presentation down to a
    repository contract
- `domain/repositories/`
  - defines the repository interfaces consumed by client use cases
- `domain/failures/`
  - defines client-facing failures and pure mapping helpers used above raw
    transport concerns
- optional `domain/events/` or `domain/results/`
  - keeps pure feature contracts shared by use cases, machines, or
    coordinators

#### `client/presentation/`

Purpose:

- UI rendering and feature-scoped client state coordination

##### `presentation/components/boundaries/`

Purpose:

- true client entry boundaries
- top-level interactive feature surfaces

Current rules:

- large interactive features may expose one workspace boundary such as
  `chat-workspace.tsx`
- smaller flows may expose one page-scale boundary such as sign-in, sign-up,
  confirm-email, or profile onboarding
- the paired boundary hook owns cross-panel or cross-step orchestration only

##### `presentation/components/parts/`

Purpose:

- feature-owned visual parts below a boundary

Sub-groups in chat:

- `parts/chat-candidates/`
  - everything only needed by the create-chat candidate panel
- `parts/chat-messages/`
  - everything only needed by the selected or pending chat surface
- `parts/chats/`
  - everything only needed by the chat list rail
- `parts/shared/`
  - small reusable chat UI helpers shared by multiple parts

Current rule:

- a part may have a colocated `use-*.ts` hook when the hook only serves that
  part
- those hooks may mix React local state with one shared coordinator or one
  provider-backed subtree
- they should not turn into a second feature-wide hook layer under another
  name

##### `presentation/components/`

Rules:

- keep JSX mostly declarative
- cross-panel orchestration belongs in one boundary hook such as
  `boundaries/use-chat-workspace.ts`
- panel-local refs and UI-only setup should stay inside the panel that owns
  them
- part-owned hooks should live beside the part they serve
- do not make the parent prepare child-private hooks when the child can own
  that setup itself

Preferred organization for non-trivial client `tsx` files:

- when one `tsx` file grows large enough to mix hook setup, shared surface
  behavior, JSX helpers, and inner components, split it with explicit framed
  sections
- preferred section order is:
  - `Setup`
    - refs
    - local state
    - derived values
    - effects
    - virtualizer setup or other hook-owned wiring
  - `Shared Behavior`
    - non-JSX local functions reused by more than one effect, event handler,
      or render path
    - typical examples are scroll syncing, pagination triggers, resize logic,
      and other surface behavior
  - `Render Helpers`
    - helper functions that return JSX fragments
  - `Return`
    - the main component return
  - `Subcomponents`
    - inner React components kept in the same file because they are private to
      that surface
- omit sections that a file does not need
- do not force this structure onto tiny linear components where the comments
  would add more noise than clarity

##### `presentation/components/**/use-*.ts`

Purpose:

- component-owned hooks colocated with the boundary or part they serve

Boundary-level hooks may own:

- route params and route-derived state
- cross-panel composition state
- seeded handoff state between workflows
- orchestration that keeps several panels coherent inside one screen
- routing side effects tied to workspace-level decisions

Part-level hooks may own:

- draft values that directly feed one panel workflow
- selected ids, filtered lists, and UI-facing derivations for one panel
- workflow-local intent or optimistic state
- coordinator-backed actions and booleans such as `canStartPendingChat`
- provider-backed state for one mounted subtree such as the active
  chat-message composer

Should stay in the component that renders the nodes:

- refs
- measured layout
- scroll containers
- focus state based on real nodes
- `IntersectionObserver` wiring
- other node-bound visibility or surface setup

##### `presentation/xstate/machines/`

Purpose:

- pure XState machine definitions
- contexts
- public received-event contracts
- public emitted-event contracts when a machine emits outward
- selectors

Rules:

- `*.received-events.ts` defines the public events accepted from outside the
  machine
- `*.emitted-events.ts` defines the public events emitted by the machine when
  that machine exposes outward workflow reactions
- if a machine emits nothing, it should not have an `*.emitted-events.ts` file
- machine-private internal events should stay inside the machine file instead
  of being promoted into public contracts

##### `presentation/xstate/machines-react-contexts/`

Purpose:

- React providers exposing mounted actor refs to client subtrees

Rule:

- mount these providers from `app/**` pages or layouts when a route subtree
  naturally owns the machine lifetime

##### `presentation/xstate/machine-bindings/`

Purpose:

- React or XState accessors over actor refs
- emitted-event subscriptions

##### `presentation/xstate/machine-coordinators/`

Purpose:

- compose several machine bindings
- own cross-machine side effects
- own reaction to emitted machine events above raw bindings

Rules:

- each coordinator is owned by one machine or one feature workflow entrypoint
- a coordinator may subscribe to emitted events from its owned machine and, in
  reaction, update other machines
- a coordinator may also react to emitted machine events by forwarding
  workflow-level callbacks upward to a boundary hook
- cross-machine propagation such as "machine A emitted an event, so machine B
  must be updated" belongs here
- screen-level UI state such as dialog visibility, route selection, layout
  branching, scroll behavior, and other view-only concerns should stay in
  boundary hooks or panel hooks, not in coordinators
- coordinators may use React hooks that are part of machine access or
  subscription plumbing
- coordinators should not use UI hooks such as `useRouter`, DOM hooks, layout
  hooks, or screen-level navigation or state hooks

### `src/features/*/server/`

Purpose:

- request-bound server part of a feature

Typical contents:

- `application/`
- `data/`

Must not contain:

- browser-only code
- client hooks or client UI state
- route composition
- route-specific server UI

Rules:

- regular server runtime files should use `import 'server-only';`

#### `server/application/`

Purpose:

- request-bound application boundary between route entry code and server-side
  data access

Typical contents:

- server use cases
- repository contracts
- feature-specific failures, results, or relay contracts when they belong above
  transport details

Rules:

- `server/application/` is intentionally named `application`, not `domain`
- the backend remains the final business owner
- `server/application/` is the mandatory pass-through layer between route
  entrypoints and repositories, so route entry code does not call
  repositories directly
- when a server use case only mirrors an equivalent client use case, it
  should stay a thin delegation layer and must not duplicate business rules
  that are already handled client-side for UX or authoritatively in the
  backend

Sub-layers:

- `application/use-cases/`
  - coordinates one server-exposed feature operation from route entry code down
    to repository contracts
- `application/repositories/`
  - defines the repository interfaces consumed by server use cases
- optional `application/failures/`
  - defines feature-specific failures and pure failure mapping contracts above
    raw transport details
- optional `application/results/` or `application/stream-relays/`
  - keeps pure server-facing feature contracts shared by use cases,
    repositories, or route handlers

#### `server/data/`

Purpose:

- server-side implementations of application contracts and request-aware
  transport details

Typical contents:

- repository implementations
- backend data sources
- request-bound auth, session, or network helpers
- server-only transport models and mappers

Rules:

- `data/` may know about backend HTTP, request cookies, access tokens,
  streaming responses, and other server transport details
- unexpected technical failures should be logged here before being collapsed
  into stable feature failures
- route composition and route-owned server rendering still belong in `app/**`,
  not in `server/data/**`

Sub-layers:

- `data/repositories/`
  - implements the contracts declared in `application/repositories/`
- `data/sources/`
  - performs raw backend transport or persistence work such as HTTP calls or
    upstream stream access
- optional `data/models/`
  - normalizes transport payloads into server-owned models used inside the data
    layer before mapping them upward
- optional `data/session/`, `data/network/`, or `data/stream-relays/`
  - keeps request-aware technical helpers close to the transport they support

---

## 3. Dependency Rules

The default dependency direction is:

### Client flow

```text
app/** page|layout that mounts the provider
↓
features/*/client/presentation/components/boundaries|parts
↓
features/*/client/presentation/components/**/use-*.ts
↓
features/*/client/presentation/xstate/machine-coordinators/**
↓
features/*/client/presentation/xstate/machine-bindings/**
- use-...machine.accessor.ts
- use-...machine.emitted-events.ts
↓
features/*/client/presentation/xstate/machines-react-contexts/**
↓
features/*/client/presentation/xstate/machines/**
↓
features/*/client/domain/use-cases/**
↓
features/*/client/domain/repositories/**
↓
features/*/client/data/repositories/**
↓
features/*/client/data/sources/**
```

### Server flow

```text
app/** page|layout|route handler
↓
optional shell/** orchestration
↓
features/*/server/application/use-cases/**
↓
features/*/server/application/repositories/**
↓
features/*/server/data/repositories/**
↓
may use:
features/*/server/data/sources/** (not used for communicating with the auth provider, which is currently supabase)
features/*/server/data/models/**
features/*/server/data/session/**
features/*/server/data/network/**
features/*/server/data/stream-relays/**
```

### Global rule

- `neutral/**` and `core/**` are support layers, not primary orchestration
  steps
- `shell/**` appears only when app-wide coordination is needed
- sharing across features is exceptional. When it happens, only use-cases are allowed
  to be shared and it has to go through a `shell/` helper.

---

## 4. Runtime and Data Flow

### First-paint rule

Choose Server when:

- SEO matters, OR
- the server naturally owns the data needed for the first visible screen and
  can improve perceived startup time

Choose Client when:

- SEO does not matter, AND
- the first screen depends mainly on client-owned state, and server rendering
  would introduce ownership mismatches or bridge complexity (that's the case for chat messages list ui)

---

## 5. Logging and Error Handling

Failure mapping and exception reporting are intentionally split:

- infrastructure and transport code may throw technical exceptions
- repositories often convert those exceptions into stable `Failure` objects
- because that conversion stops exceptions from bubbling further, unexpected
  exceptions must be logged and reported at the layer that collapses them

#### Server side

Use Pino for local logging and redaction, and Sentry for non-local reporting.
Tag server-side Sentry reports with `runtime = next-server` so server and
client issues stay distinguishable in Sentry.

Rules:

- log unexpected failures in `src/features/**/server/data/repositories/**`
  - these failures may come from repository bugs or backend bugs
  - this is required because repositories convert thrown exceptions into
    `Failure` objects, so those exceptions would otherwise stop bubbling before
    reaching Sentry
  - use Pino for local debugging and send unexpected repository exceptions to
    Sentry
- when exceptions are allowed to escape from `server/application/**` or
  `server/actions/**`, report them at the server action or server entrypoint
  layer directly to Sentry
  - no extra Pino log is required for local debugging in that case because the
    stack trace is already bubbling
  - this preserves the extra context carried by
    `Sentry.withServerActionInstrumentation(...)`
- `src/instrumentation.ts` must report server-side exceptions that happen
  during request or render processing through the `onRequestError` hook
  - server rendering errors
  - route/request handling errors
  - runtime errors during server request execution

#### Client side

Use `ClientAppLogger` for local console logging and Sentry for non-local
reporting. Tag client-side Sentry reports with `runtime = next-client` so
client and server issues stay distinguishable in Sentry.

Rules:

- send client runtime exceptions through route/global error files such as:
  - `src/app/global-error.tsx`
  - `src/app/(ui)/auth/error.tsx`
  - `src/app/(ui)/(protected)/error.tsx`
  - other route-specific `error.tsx` files when a page subtree needs dedicated
    handling
- do not add extra console logging just to inspect those exceptions locally,
  because the stack trace is already surfaced
- log unexpected failures in
  `src/features/**/client/data/repositories/**`
  - these failures may come from client repository bugs or from route-handler /
    transport bugs
  - this is required because client repositories also collapse thrown
    exceptions into `Failure` objects before they could bubble to route/global
    error files
- in client XState machines, reserve `onError` for unexpected exceptions only
  and report those exceptions through `ClientAppLogger`
  - once an unexpected actor exception is handled inside machine `onError`, you
    can no longer rely on it bubbling to route/global error files

#### Sentry build logs

Sentry build logs are the logs emitted by the Sentry build/plugin integration
when a Sentry-specific build step fails.

Rules:

- `withSentryConfig(...)` runs during the app build
- that is where Sentry build/plugin behavior is executed
- the relevant integration point is `next.config.ts`

---

## 6. Testing Support and Top-Level Runtime Files

### Shared Test Infrastructure: `src/test/`

Purpose:

- shared test-only support
- test helpers, fixtures, and mocks reused across feature tests
- not the main home of unit or framework/glue tests; those should usually stay
  near the feature or app code they exercise

Typical contents:

- TypeScript test glue
- shared fixtures and factories
- transport, repository, and server-only runtime mocks
- runtime mocks for server-only imports

### Test strategy

#### Unit

- test one small piece in isolation
- main targets:
  - client XState machines
  - client domain use cases
  - server application use cases
  - pure core/neutral helpers with real logic
- keep these tests close to the feature code they cover

#### Framework/glue

- test Next/React adaptation code when it contains real branching
- main targets:
  - route handlers
  - pages
  - layouts
  - provider mounting and error boundaries
- keep these tests close to `app/**` or the feature entry they cover

#### Integration

- test several real app pieces working together
- main targets:
  - repository + mocked transport
  - use case + real repository implementation
  - route handler + use case + repository mock
- focus on mapping, failure propagation, and cross-layer behavior

#### End-to-end

- test the real user flow in the running web app
- main targets:
  - auth flows
  - onboarding redirects
  - protected navigation
  - create post / open chat / send message flows
- cover only the critical cross-layer journeys

### Top-level runtime files

These are not folders, but they are part of the architecture:

- `instrumentation.ts`
  - Next server runtime instrumentation entrypoint
- `instrumentation-client.ts`
  - Next client runtime instrumentation entrypoint
- `sentry.server.config.ts`
  - server-side Sentry initialization
- `sentry-runtime-options.ts`
  - shared Sentry runtime option builder
- `proxy.ts`
  - Next proxy entrypoint used before matching app routes

## 7. Adding or Evolving a Feature

Recommended sequence:

1. add server-side feature logic:
   1. domain
   2. data
   3. expose the feature through thin `src/app/**` routes, pages, layouts, or
      route handlers
2. add client-side feature logic:
   1. domain
   2. data
   3. presentation state with XState
   4. presentation components
3. wire dependencies in `src/shell/**` only when the concern is truly app-wide

Notes:

- define runtime-neutral feature contracts in `src/features/*/neutral` only when
  both runtimes truly need them
- update shared runtime boundaries such as auth/session, route contracts, or
  Sentry/error handling only when the feature changes a cross-feature flow
