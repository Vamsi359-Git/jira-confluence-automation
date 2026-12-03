# Specification Implementation Checklist

**Review date**: 2026-12-03

**Specification reviewed**: [specification.md](./specification.md)

## Scope and verification

This review evaluates the dashboard application in `apps/` and `packages/`, its configuration, and Docker setup. The standalone Python utilities are noted where relevant but are not treated as integrated dashboard features.

**Summary**: The repository builds and its scaffold tests pass, but the dashboard is still a preview. The initial versioned reporting schema, fail-closed configuration loader, and typed frontend API-client boundary are in place, while API dashboard/refresh handlers, services, and Atlassian clients remain empty and pages contain placeholders. Consequently, most functional requirements are not implemented and cannot be behaviorally verified. T007 refresh and T008 retention policies are approved but their runtime behavior remains unimplemented.

**Status meanings**: “Implemented” describes code in the current dashboard; “Works” is based on behavior exercised by tests or directly observable in the implementation. A passing build is not evidence that a feature works.

**Verification run**:

- `npm test`: passed, 9 API tests (4 scaffold and 5 configuration) and 9 frontend tests (3 route-render and 6 API-client boundary cases).
- `npm run build`: passed for shared, API, and web workspaces.
- `npm run typecheck`: passed for all workspaces.
- `npm run lint`: passed for the API, shared contracts, and frontend.
- `npm run db:migrate`: applied the versioned schema to local PostgreSQL; a fresh isolated schema and rollback were also verified, and invalid database configuration returned a nonzero failure.
- `npm run test:database`: passed 3 integration checks for database connectivity, isolated migration/rollback, and migration failure reporting.
- `npm run start:api` without `config/config.yaml`: failed before listening with an actionable copy/configuration message.
- Frontend API-client tests cover reporting API paths, schema validation, and surfaced network/HTTP failures. These checks do not verify dashboard data, Atlassian integration, authorization, privacy enforcement, or refresh behavior.

## Triage and disposition

- **Real implementation gaps**: Every incomplete user-story scenario (US1-AS1–AS3, US2-AS1–AS4, US3-AS1–AS4, and US4-AS1–AS4) and every FR-001–FR-021 row marked No, Partial, or Not verifiable. Partial UI copy and standalone CSV utilities do not satisfy the integrated web-app requirements.
- **Real verification gaps**: NFR-002–NFR-005 where marked No/Partial, SC-001–SC-008, and the listed edge cases. Add fixture/API/UI tests with the feature that implements each behavior; these criteria are not separate feature implementations.
- **Already implemented**: NFR-001's technology scaffold and the basic API health/error and frontend route behavior described in the verification results. No feature behavior is considered complete based on a passing build alone.
- **Out of scope (approved)**: CSV delivery/export and continued Power BI support; ticket-to-knowledge linking, documentation freshness checks, backlog-ageing metrics, separate reopened-ticket analytics, and response/resolution duration statistics outside the approved SLA measures; proactive refresh-failure notifications. Legacy CSV components may be retired or repurposed only after the web replacement is accepted. The standalone Python utilities are not integrated dashboard requirements.
- **Nice-to-have**: None of the listed unchecked requirements is merely cosmetic polish. Visual refinements beyond the required feature states can wait until functional behavior exists.
- **Implementation gate**: T001-T009 are complete and the specification is approved for implementation. Continue in task/dependency order. Atlassian API/permission research is assigned to T021, and supported browsers/devices plus measurable accessibility/performance/availability targets must be agreed before T033 acceptance.
- **Progress**: T012's schema/migration, T014's fail-closed configuration, T015's backend foundation checks, and T018's shared frontend API boundary are implemented and verified. FR-021's retention purge, refresh behavior, source integration, metrics, and access controls remain implementation gaps.

## User-story acceptance scenarios

| Requirement | Implemented? | Does it work? / evidence |
|---|---|---|
| US1-AS1: Overview displays SLA, ticket trends, and current backlog | Partial — cards/chart are placeholders | No live values or calculations; see [OverviewPage](../apps/web/src/pages/OverviewPage.tsx) and empty [dashboard.service.ts](../apps/api/src/services/dashboard.service.ts). |
| US1-AS2: Date range filters time-based ticket, SLA, and Confluence results | No | Filter components and API route are empty; no filtering behavior to test. |
| US1-AS3: Empty range has explicit state and no invalid/stale result | Partial — static “No data yet” preview | No data-dependent empty, unavailable, or stale state exists; [OverviewPage](../apps/web/src/pages/OverviewPage.tsx). |
| US2-AS1: Authorized manager sees person-level ticket and Confluence counts | No | [PeoplePage](../apps/web/src/pages/PeoplePage.tsx) contains placeholders; no data API. |
| US2-AS2: Person/date/priority filters affect matching metrics | No | No implemented filters or metric queries. |
| US2-AS3: Unauthorized users are denied access to person data | No | [auth.middleware.ts](../apps/api/src/middleware/auth.middleware.ts) and dashboard route are empty; the page explicitly warns it is not access-protected. |
| US2-AS4: Person counts are context, not rankings/scores | Partial — disclaimer copy exists | No real counts render, so behavior with actual metrics is unverified; [PeoplePage](../apps/web/src/pages/PeoplePage.tsx). |
| US3-AS1: Authenticated organization user sees filtered team aggregates | No | [TeamPage](../apps/web/src/pages/TeamPage.tsx) is a placeholder and the dashboard route is empty. |
| US3-AS2: Team response contains no person-level data or identifiers | Partial — preview currently renders no real data | No team API or authorization boundary exists; response privacy is unverified. |
| US3-AS3: Date/priority filters and suppression apply to team aggregates | No | No aggregate computation, filters, or suppression implementation. |
| US3-AS4: Cells below the five-person/five-issue threshold are suppressed | No | No server-side team response or suppression tests. |
| US4-AS1: Operator-managed 02:00 UTC or manual refresh fetches 90-day history and all-age open backlog | No | Refresh route/service and Jira/JSM/Confluence clients are empty; no scheduler is present. |
| US4-AS2: Repeated refreshes do not duplicate or corrupt data | No | No refresh persistence or reporting schema/migrations. |
| US4-AS3: Incomplete source refresh is not presented as current | No | No refresh status/data path; only a static disconnected preview. |
| US4-AS4: Overlapping refresh triggers are skipped and recorded | No | No scheduler, refresh lock, or refresh-attempt record exists. |

## Functional requirements

| Requirement | Implemented? | Does it work? / evidence |
|---|---|---|
| FR-001: Non-secret source configuration and fixed 90-day window | Partial | [load-config.ts](../apps/api/src/config/load-config.ts) validates non-secret URLs, non-empty JQL, spaces, and effective-dated roster at startup; source clients do not yet use the config and JQL semantics are not validated against Jira. |
| FR-002: Jira historical tickets, separate open backlog, approved fields | No | The migration defines the approved ticket storage fields, but [jira.client.ts](../apps/api/src/clients/jira.client.ts), dashboard service, and refresh service are empty; no Jira ingestion is implemented. |
| FR-003: Retrieve and retain relevant JSM SLA measurements | Partial — legacy standalone fetch utility | [fetch_sla.py](../tools/fetch_sla.py) fetches CSV data but is not connected to the app or tested against app behavior. |
| FR-004: Page-version/comment events, stable deduplication, minimal fields | Partial — legacy page-version utility only | [confluence_page_events.py](../tools/confluence_page_events.py) derives page create/edit events, but has no comments, stable version/comment keys, or app integration. |
| FR-005: Effective-dated roster attribution and restricted diagnostics | No | No roster/configuration, attribution, or diagnostics implementation. |
| FR-006: Daily refresh, fixed window, all-age open snapshot, idempotency | No | No scheduler, refresh implementation, or persistence. |
| FR-007: Pagination, bounded 429 retries, `Retry-After`, incomplete-refresh reporting | Partial — some legacy utilities | Standalone Python utilities include pagination/retry patterns, but app clients are empty and refresh failure reporting is absent. |
| FR-008: Overview SLA, created/resolved trends, open count and approved dates | Partial — visual placeholders only | No live metric computation or rendered values; [dashboard_metrics.py](../tools/dashboard_metrics.py) is not integrated and does not implement the approved SLA rules. |
| FR-009: Person metrics only in restricted view; assignee-at-resolution attribution | No | No auth/data path or Jira issue-history attribution. |
| FR-010: UTC boundaries, daily buckets, metric-specific filters and backlog behavior | No | No implemented filter components or server-side metric filtering. |
| FR-011: Organization SSO and trusted Delivery Manager role authorization | No | No OIDC/SAML provider or role mapping; auth middleware is empty. |
| FR-012: Aggregate-only team API, allowed metrics, k=5 suppression, no person filter/export | No | Team page says privacy controls are not implemented; dashboard route and service are empty. |
| FR-013: Activity/throughput presented as context, not scores | Partial — explanatory copy only | No real metrics to verify; no ranking behavior is implemented because no metric view exists. |
| FR-014: Do not collect/persist descriptions, page bodies, or unrelated fields | Not verifiable | No app ingestion/storage path exists, so there is no field allowlist or persistence behavior to test. |
| FR-015: Atlassian credentials server-side only; not stored in config/logs/browser | Partial — legacy tools read environment variables | App has no Atlassian integration yet; secret-handling behavior for a functioning app is unverified. |
| FR-016: Preserve last complete dataset and distinguish stale/unavailable data | No | No refresh state or persistence; frontend shows only static preview status. |
| FR-017: Approved two-goal SLA calculation, cycle selection, date and missing-data rules | No in the app; legacy behavior conflicts | [fetch_sla.py](../tools/fetch_sla.py) prefers a completed cycle over an ongoing one, contrary to the approved active-ongoing preference; [dashboard_metrics.py](../tools/dashboard_metrics.py) counts finished cycles rather than the approved two-goal ticket denominator. |
| FR-018: Resolved state requires resolution and resolution date | No | No Jira state classifier; legacy CSV metrics rely on an `is_resolved` field. |
| FR-019: Attribute resolution to assignee at latest resolved transition | No | No issue-history retrieval or resolution-time assignee attribution. |
| FR-020: UTC reporting time zone | No | No app date processing or UTC trend buckets. |
| FR-021: Retention/purge rules for reporting records, roster history, refresh metadata, and backups | Partial — schema foundation | Snapshot, roster, and refresh-attempt records are modeled, but scheduled purge and backup expiry behavior are not implemented. |

## Non-functional requirements

| Requirement | Implemented? | Does it work? / evidence |
|---|---|---|
| NFR-001: React 18/Vite, Node/Express, PostgreSQL 15 via Docker | Yes — foundation | Workspace manifests, [compose.yaml](../compose.yaml), build, and typecheck confirm the stack is configured. The tests do not verify a live PostgreSQL-backed dashboard. |
| NFR-002: Referential consistency and atomic refresh visibility | Partial | The initial schema defines keys and foreign-key relationships; no refresh writes or atomic publication transaction exists. |
| NFR-003: Least privilege and data minimization | Partial / not verifiable | The schema excludes ticket summaries, source bodies, and unrelated fields, but no Atlassian ingestion or authorization boundary exists. |
| NFR-004: Routine tests use sanitized data and no production credentials | Partial | API/UI/config/database tests run without Atlassian credentials, live source data, or production data; there are no feature-specific metric fixtures yet. |
| NFR-005: View 90 days and select at least a 30-day range | No | The overview displays a static “Rolling 90 days” label, but no date-range control or data exists. |

## Success criteria

| Criterion | Implemented? | Does it work? / evidence |
|---|---|---|
| SC-001: Fixture ticket and Confluence counts match source events | No | No feature fixtures, ingestion, or dashboard metric tests. |
| SC-002: Fixture SLA percentage and missing-measurement count match FR-017 | No | No app SLA implementation/tests; legacy calculations conflict with FR-017. |
| SC-003: Repeated refresh is complete, consistent, and duplicate-free | No | No refresh persistence or idempotency tests. |
| SC-004: 429 retry honors `Retry-After` and collects all fixture pages | Partial — utility code only | Some standalone utilities implement retries/pagination, but no application-level fixture test verifies this criterion. |
| SC-005: Authorization and team suppression prevent individual-data exposure | No | No authorization implementation, aggregate API, or suppression tests. |
| SC-006: Prohibited source-body fields are absent from stored records | Partial / not verifiable | The initial schema has no description, page-body, or comment-body columns; there is no ingestion path yet to verify persisted source values. |
| SC-007: Failed refresh preserves last complete data and reports stale status | No | No refresh/data-status implementation or tests. |
| SC-008: Date/priority/person filter matrix matches fixtures | No | No implemented filters or metric fixtures. |
| SC-009: Retention purges historical data/metadata and bounds backup expiry | No | No purge behavior or backup-retention operational checks exist. |

## Edge-case coverage

| Specification edge case | Implemented? | Does it work? / evidence |
|---|---|---|
| Missing/invalid/expired credentials or insufficient source permissions | No | No app source authentication/client behavior. |
| Pagination, 429, empty pages, malformed source responses | Partial — some legacy retry/pagination code | No app clients or integration tests; empty/malformed source handling is unverified. |
| Source outage or only one source succeeds | No | No refresh orchestration or partial-failure state. |
| Overlapping scheduled/manual refresh triggers | No | No single-flight refresh control or skipped-trigger record. |
| Missing assignee/date, unknown priority, status/resolution disagreement | No | No ticket ingestion/classification/filter logic. |
| Ongoing/missing/duplicate/unclassifiable SLA data | No | No app SLA processing; legacy behavior does not match the approved rules. |
| Missing page versions, pre-collection comment deletion, unmapped author | Partial — page versions only | No comment collection, roster mapping, or diagnostics in the app. |
| Invalid roster or JQL | Partial | Roster shape/dates/overlaps and required JQL fields are validated at startup; JQL syntax and source validity await T021 integration. |
| Empty reporting window and UTC boundary dates | No | No app date/filter implementation. |
| Direct attempt to retrieve individual data from team view/API | No | No access-control middleware or team API to enforce the boundary. |

## Overall conclusion

The current implementation is a passing **application scaffold**, not a working analytics dashboard. The tested behavior is limited to API liveness/readiness/error responses, rendering three placeholder routes, validating browser responses at the shared API boundary, applying and rolling back the initial schema, checking database connectivity, and validating operator configuration. The most important implementation gaps are source-client use of configuration, data ingestion/persistence, retention purging, refresh orchestration, metric/filter logic, SSO/authorization, and team-view suppression. T007/T008 policies are approved but not implemented; T009, T012-T015, and T018 are complete, so implementation may proceed in task/dependency order.
