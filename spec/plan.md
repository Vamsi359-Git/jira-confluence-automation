# Implementation Plan: Jira/Confluence Contributor Analytics Dashboard

**Feature Branch**: Not assigned (project-level plan)

**Created**: 2026-12-03

**Status**: Approved for implementation

**Specification**: [Feature specification](./specification.md)

**Review findings**: [Clarifications and gaps](./clarify.md)

**Constitution**: [Project constitution](./constitution.md)

## 1. Objective

Deliver the Module 08 contributor analytics capability as a React 18/Vite web application with a Node.js/Express backend and PostgreSQL 15 via Docker. Keep Jira/JSM and Confluence integrations server-side, preserve the approved privacy boundary, and publish dashboard data only after a complete, validated refresh.

The plan builds on the committed placeholder structure under `apps/`, `packages/`, `config/`, and `data/`. T008 confirms React/PostgreSQL replaces the CSV/Power BI flow for the first release. Retire or repurpose legacy CSV-related placeholders only after the web replacement is accepted.

## 2. Technical Approach

### 2.1 Application boundaries

```text
Jira/JSM Cloud ----\
                    > Node.js integration and refresh services
Confluence Cloud --/                 |
                                      v
                              PostgreSQL 15
                                      |
                                      v
React/Vite browser <---- Express read API
```

- The browser communicates only with the Express API; it never calls Atlassian directly.
- Keep source clients, refresh/metric services, persistence, API routes, and UI responsibilities separate, following the existing skeleton.
- Share stable request/response types and validation schemas through `packages/shared`.
- Keep Atlassian credentials in server-side environment variables. Non-secret service URLs, JQL, spaces, and roster configuration remain separate.
- Use versioned database migrations and Dockerized PostgreSQL for local development and automated tests.
- Do not persist ticket summaries unless the product owner confirms a user need; default to the minimum field set required by the approved metrics.

### 2.2 Refresh and data publication

Implement source collection as a repeatable workflow: retrieve and validate paginated responses, transform them through an explicit field allowlist, and prepare a candidate reporting dataset. Publish it only after the required Jira/JSM and Confluence portions complete successfully. A failed or partial run must leave the last complete dataset available and be recorded as unsuccessful.

During the data-volume spike, choose between a full rolling-window rebuild and idempotent upserts. In either case, define stable uniqueness keys for tickets, SLA measurements, page versions, comments, and other activity events before persistence. Avoid assuming that `updated >= -90d` is sufficient for the current backlog; implement historical trends and current-open-ticket retrieval according to the resolved specification.

## 3. Delivery Phases and Milestones

The four phases proceed in order. Product decisions T001-T008 are approved and recorded in [specification.md](./specification.md); no domain behavior remains blocked on clarification. Verify Atlassian API behavior and permissions at T021 before source-client implementation, and agree measurable quality targets at T033 before final acceptance. No calendar estimates are assigned because team capacity and release dates were not provided.

### Phase 1 - Backend setup (database and API skeleton)

**Milestone M1: Backend foundation runs locally**

- Complete the backend package and scripts in the existing `apps/api/` structure; establish shared TypeScript and validation conventions with `packages/shared/`.
- Configure Docker Compose for PostgreSQL 15, database connectivity, and a versioned migration mechanism.
- Add the initial schema only after entity keys, retention rules, and the 90-day window behavior are approved.
- Complete the Express application/server skeleton, route registration, consistent error handling, and a basic health/readiness check.
- Validate non-secret configuration at startup. Keep Atlassian credentials server-side, out of source control and logs; keep `.env.example` free of secrets.
- Add backend build, type-check, lint, and test commands, including a database connectivity/migration test.
- Do not add Jira/Confluence business logic or metric calculations in this setup phase.

**Exit criteria**:
- API and PostgreSQL start using documented local commands.
- A fresh database can be migrated and connected to by the API.
- Backend checks pass, and no secret is required for the skeleton or committed to the repository.

### Phase 2 - Frontend setup (UI skeleton and routing)

**Milestone M2: Frontend shell and routes are ready**

- Complete the React 18/Vite package in `apps/web/`, including build, type-check, lint, and test commands.
- Add the application shell, shared layout/navigation, and routes for the overview, private people view, and team view.
- Connect the frontend to an API-client boundary in `apps/web/src/api/`; keep shared contracts in `packages/shared/`.
- Add placeholder page and filter components using the existing skeleton, without implementing metric behavior.
- Establish reusable loading, empty, error, and access-denied presentation states. Route-level checks are not a substitute for backend authorization.
- Ensure the browser never calls Jira, JSM, or Confluence directly.

**Exit criteria**:
- The frontend builds and each required route renders its placeholder page.
- Navigation and shared layout work without Atlassian credentials or live data.
- Frontend tests verify route rendering and that API access uses the backend client boundary.

### Phase 3 - Feature implementation (one feature at a time)

**Milestone M3: Each approved feature slice passes its acceptance tests**

Implement vertical slices in the following order. A slice includes its required database change, backend integration/service/API work, frontend behavior, and focused automated tests. Complete and review one slice before starting the next; shared plumbing may be introduced once when the first slice needs it.

1. **Reliable refresh foundation**: implement the approved schedule, source-client conventions, pagination, response validation, bounded retries with `Retry-After`, idempotent writes, refresh status, and safe publication that preserves the last complete dataset.
2. **Jira ticket overview**: implement the approved ticket-selection rules, current backlog, created-versus-resolved trend, date/priority behavior, and the overview UI.
3. **SLA compliance**: implement JSM SLA retrieval and the approved calculation, then add the overview metric and its edge-case tests.
4. **Confluence activity**: implement page creation/edit/comment event collection and the approved event counting and attribution rules.
5. **Private people view**: implement per-person ticket and Confluence metrics, person filtering, and server-side authorization using the approved identity model.
6. **Shareable team view**: implement aggregate-only results, approved small-cell privacy controls, and the team view without person-level identifiers or records.

For each slice:
- Trace work to the relevant feature requirements and acceptance scenarios.
- Test transformations and metric rules with synthetic or sanitized fixtures.
- Test API behavior, including invalid filters and source/data failure behavior relevant to that slice.
- Verify field allowlists and privacy boundaries before moving to the next slice.

**Exit criteria**:
- All approved feature slices are implemented and individually accepted.
- Metric calculations match the agreed examples; no unresolved blocking clarification is encoded as an assumption.
- Refreshes are repeatable, rate-limit aware, and never publish partial data as complete.

### Phase 4 - Integration and testing

**Milestone M4: Integrated acceptance suite passes**

- Run the full application with the Dockerized PostgreSQL database and test migrations from an empty database.
- Run unit, API contract, integration, and end-to-end tests across the completed frontend, Express API, refresh workflow, and persistence layer.
- Verify pagination, `Retry-After`, idempotency, atomic publication, retention, filters, stale/failed refresh states, and recovery after source/database failures.
- Verify server-side authorization for direct API requests and confirm the team API/UI cannot expose individual-level data.
- Verify frontend accessibility, supported browsers/devices, and performance targets that were agreed in the specification.
- Use synthetic or sanitized fixtures in routine testing; any optional non-production source smoke test must be isolated and must not expose credentials or personal data.
- Document configuration and secret provisioning, refresh scheduling, monitoring/alerts, troubleshooting, backup/restore expectations, and release procedure.
- Trace each feature requirement to a passing test or documented operational check and review the result against the constitution.

**Exit criteria**:
- All acceptance tests pass without production credentials or production data.
- No blocking `[NEEDS CLARIFICATION]` items remain.
- Deployment and operations owners accept the runbook and security/privacy boundaries.

## 4. Phase-to-Requirement Traceability

| Phase | Primary requirements and criteria |
|---|---|
| Phase 1 - Backend setup | NFR-001-NFR-004; database and API foundation for FR-001-FR-021 |
| Phase 2 - Frontend setup | User Stories 1-3 route and application-shell foundation |
| Phase 3 - Feature implementation | User Stories 1-4; FR-001-FR-021; SC-001-SC-008 |
| Phase 4 - Integration and testing | NFR-002-NFR-005; FR-021; SC-001-SC-008; constitution verification principles |

## 5. Risks, Dependencies, and Guardrails

- **Approved product decisions**: Authentication, metric formulas, backlog selection, privacy treatment, configuration ownership, retention, and first-release scope are recorded in T001-T008. Preserve them in schema and API contracts; do not re-open them as implementation assumptions.
- **Atlassian API volume and latency**: SLA lookup per ticket and Confluence version history may be expensive. Measure expected request counts, respect rate limits, and add caching only with a documented freshness/invalidation rule.
- **Data completeness**: JSM and Confluence can fail independently. Do not mix an incomplete new snapshot with a prior complete one unless the product owner explicitly approves partial-source availability.
- **Identity changes**: Atlassian account IDs and team membership can change or be unmapped. Preserve attribution only according to the approved roster-history rules.
- **Privacy**: Keep individual data behind server-side authorization; do not assume that removing names from an aggregate alone prevents re-identification.
- **Scope control**: Keep ticket-to-knowledge linking, documentation freshness checks, backlog-ageing metrics, separate reopened-ticket analytics, response/resolution duration statistics outside the approved SLA measures, CSV export, and continued Power BI support out of the first release. Reopened-ticket state handling remains required.
- **No live-data test dependency**: Routine CI and tests use synthetic/sanitized fixtures. Any optional non-production integration smoke test must be isolated and must not expose credentials or personal data.

## 6. Definition of Done

- All implementation work maps to an approved requirement and acceptance criterion.
- Versioned migrations, type checks, builds, and relevant automated tests pass.
- Refreshes are repeatable, rate-limit aware, and never publish partial data as complete.
- Private and shareable views enforce the approved access and privacy rules at the API boundary.
- Only approved, necessary data is persisted; credentials and sensitive payloads are absent from logs and browser code.
- FR-021 retention and backup-expiry requirements are verified; supported browsers/devices and measurable quality targets are agreed and tested.
- The operations documentation and deployment configuration are reviewed, and no blocking clarification remains.
