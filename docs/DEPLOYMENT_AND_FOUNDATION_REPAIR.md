# Deployment and Foundation Repair Notes

## Scope

This branch prepares the repository for a branch-scoped Cloudflare Workers/OpenNext deployment and documents the foundation gaps found during source review. It does not create Cloudflare resources, set secrets, or claim distributed operation.

## Deployment identity

The package/workspace identity is `void-nexus`. OpenNext's generated framework bindings must be inspected after its build. In particular, verify that `WORKER_SELF_REFERENCE` targets the existing `void-nexus` Worker. Do not duplicate framework-managed `ASSETS`, `IMAGES`, self-reference, or incremental-cache bindings unless the generated config proves that manual configuration is required.

The previous build reached Worker version creation and failed because the generated self-reference targeted missing Worker `ai-studio-applet` (Cloudflare error 10143). This branch must be deployed to establish whether the identity correction resolves that failure.

## Secrets and Gemini

`GEMINI_API_KEY` is now read when a request constructs the Gemini client, not during module import. Configure it as a Cloudflare runtime secret. Do not place it in source control or expose it to client bundles. If a build still calls Gemini during static generation, investigate that route's rendering behavior rather than injecting a secret into a static artifact.

## D1 preparation

`migrations/0001_aethermesh_events.sql` defines the initial relational schema for canvases, append-only event records, agent registrations, and skill execution records.

No D1 database is created by this branch. After explicit authorization:
1. Create `void-nexus-events`.
2. Bind it as `DB` in the Wrangler configuration using the returned database ID.
3. Apply the migration.
4. Implement a D1-backed repository adapter and integration tests.
5. Switch API routes only after adapter parity and migration tests pass.

The current `lib/events/store.ts` remains a local/process-memory implementation. The migration alone does not make the application persistent.

## Security gates

The current agent registration and event routes trust request-body participant identity and canvas grants. Before production exposure, implement authenticated agent credentials, server-side canvas authorization, request validation, replay protection, and rate limiting. The current skill execution endpoint returns synthetic MCP telemetry; it must remain classified as simulated until a real authenticated MCP gateway supplies execution evidence.

## Streaming gates

The current SSE route uses a process-local EventEmitter and has no durable replay cursor. Production streaming requires event replay (for example, Last-Event-ID / sequence cursor), gap detection, and a cross-instance delivery mechanism.

## Verification labels

Use these labels precisely:
- DECLARED: documented intent or contract.
- IMPLEMENTED: source code exists.
- EXECUTED: a specific command or runtime action was run.
- VERIFIED: the result was checked against an independent, relevant acceptance criterion.
- SIMULATED: a result is synthetic and does not establish a real external action.
- UNKNOWN: evidence is absent.
