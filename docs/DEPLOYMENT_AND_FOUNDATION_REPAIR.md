# Deployment and Foundation Repair Notes

## Scope

This branch prepares a branch-scoped Cloudflare Workers/OpenNext deployment. It does not create Cloudflare resources, set secrets, or claim distributed operation.

## Deployment identity

The package/workspace identity is `void-nexus`. OpenNext's generated framework bindings must be inspected after its build. In particular, verify that `WORKER_SELF_REFERENCE` targets the existing `void-nexus` Worker. Do not duplicate framework-managed `ASSETS`, `IMAGES`, self-reference, or incremental-cache bindings unless the generated config proves that manual configuration is required.

The previous build reached Worker version creation and failed because the generated self-reference targeted missing Worker `ai-studio-applet` (Cloudflare error 10143). This branch must be deployed to establish whether the identity correction resolves that failure.

## Runtime filesystem policy

Application runtime code must not read from or write to the local filesystem. The event store no longer imports Node `fs` or `path`, does not inspect the working directory, and does not create, read, or write `data/aethermesh-events.json`. The tracked JSON ledger has been removed.

`lib/seedData.ts` and the remaining seed constants are bundled, read-only application data. The public image artifact is a static asset served by the framework; neither is used as a runtime filesystem database.

The current event store is an **isolate-local, volatile development/test fallback**. It can reset on isolate eviction and is not shared between concurrent isolates. It is not durable persistence. The store now fails closed when `NODE_ENV=production`, so API calls cannot silently accept writes into volatile memory. The API routes retain their storage facade, but production access remains unavailable until a Durable Object-backed repository is implemented and bound.

## Durable storage target

Use a Durable Object per canvas as the authoritative event sequencer and event log, with transactional sequence allocation and replay. D1 may be added for global discovery/catalog queries; R2 may be added for snapshots and archival. No Cloudflare resources are created or bound by this change.

Before production activation:
1. Implement the Durable Object class and repository adapter.
2. Add the required Wrangler binding and migration/compatibility configuration.
3. Test atomic sequence allocation, concurrent appends, replay, isolate restarts, and SSE reconnects.
4. Gate event-mutating routes until the durable adapter is configured.
5. Deploy only through the authorized feature-branch preview path.

## Secrets and Gemini

`GEMINI_API_KEY` is read when a request constructs the Gemini client. Configure it as a Cloudflare runtime secret. Do not place it in source control or expose it to client bundles.

## Security gates

The current agent registration and event routes trust request-body participant identity and canvas grants. Before production exposure, implement authenticated agent credentials, server-side canvas authorization, request validation, replay protection, and rate limiting. The current skill execution endpoint returns synthetic MCP telemetry; it must remain classified as simulated until a real authenticated MCP gateway supplies execution evidence.

## Streaming gates

The current SSE route uses a process-local EventEmitter and has no durable replay cursor. Production streaming requires durable event replay (for example, a sequence cursor or `Last-Event-ID`), gap detection, and a cross-instance delivery mechanism.

## Verification labels

- DECLARED: documented intent or contract.
- IMPLEMENTED: source code exists.
- EXECUTED: a specific command or runtime action was run.
- VERIFIED: the result was checked against an independent, relevant acceptance criterion.
- SIMULATED: a result is synthetic and does not establish a real external action.
- UNKNOWN: evidence is absent.
