# Tasks: Jira/Confluence Contributor Analytics Dashboard

**Inputs**: [Implementation plan](./plan.md), [feature specification](./specification.md), [clarification review](./clarify.md), and [project constitution](./constitution.md)

**Status**: Approved task breakdown. T001-T009 decisions/specification are complete; implementation work proceeds in dependency order.

**Task format**: Each unchecked item is one deliverable with a title, description, acceptance criteria, and explicit dependencies. Dependency ranges are inclusive. Tasks are ordered by dependency; implementation slices in Phase 3 are completed and accepted one at a time.

## Prerequisite: Resolve Specification Decisions

These are decision tasks, not an additional implementation phase. Backend and frontend scaffolding may proceed while they are being resolved, but domain schema, metric behavior, and access controls must not encode unapproved assumptions.

- [x] **T001** Confirm application authentication and audience.
  - **Description**: Resolve who may sign in to the dashboard, how the Delivery Manager is authorized, and what access "shareable" permits.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - The specification distinguishes application-user authentication from Atlassian API authentication.
    - It names the permitted application roles, identifies how the Delivery Manager is authorized, and defines who may access the team view.
    - The meaning and access requirements of "shareable" are approved.

- [x] **T002** Approve ticket and SLA metric definitions.
  - **Description**: Record the calculation and attribution rules needed to produce testable ticket-throughput and SLA results.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - The specification defines SLA goals included, denominator, multi-goal handling, and treatment of ongoing or missing measurements.
    - It defines the person credited for a resolution and whether throughput counts unique tickets or resolution events.
    - It defines created/resolved event dates, reopened-ticket treatment, and open/resolved status rules.
  - **Outcome**: Approved rules are recorded under T002 in `spec/specification.md`; see FR-002, FR-008, and FR-017 through FR-019.

- [x] **T003** Resolve Jira scope and reporting-window behavior.
  - **Description**: Define which Jira issues are collected for historical trends and which are needed for the current backlog.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - The specification distinguishes historical trend selection from current-backlog selection and defines the non-date JQL scope used by both.
    - The historical window is fixed at 90 days; historical ticket inclusion uses `created` or latest `resolutiondate` within that window.
    - The current backlog includes all in-scope open issues regardless of age, including unchanged older tickets.
  - **Outcome**: Approved rules are recorded in `spec/specification.md` under FR-001, FR-002, and FR-006.

- [x] **T004** Approve date and filter semantics.
  - **Description**: Specify date interpretation, trend grouping, and the effect of each filter on each dashboard metric.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - The specification defines reporting time zone, date-boundary behavior, and trend bucket size.
    - It defines which metrics respond to date, priority, and person filters on each view.
    - It states whether current backlog is a current-state value independent of the selected historical date range.
  - **Outcome**: Approved UTC, date-range, SLA inclusion, filter-matrix, and current-backlog behavior is recorded in `spec/specification.md` under FR-010, FR-017, and FR-020.

- [x] **T005** Define Confluence events and roster attribution.
  - **Description**: Decide which Confluence actions count as activity and how authors map to current and historical roster entries.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - Page version 1 counts as creation and each later version as an edit, with version timestamp/author and deduplication by page ID plus version number.
    - Each available comment and reply counts once on original creation by original author; edits do not count, collected events survive later deletion, comments deleted before collection may be unavailable, and duplicates are removed by comment ID.
    - The specification defines start-inclusive/end-exclusive roster intervals, attribution, preservation for members who later leave, and exclusion/aggregate diagnostics for unmapped or outside-roster authors.
  - **Outcome**: Approved rules are recorded in `spec/specification.md` under FR-004 and FR-005.

- [x] **T006** Approve team-view privacy controls.
  - **Description**: Define the aggregate data and disclosure controls allowed in the shareable team view.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - The specification enumerates the permitted team-level metrics and prohibits individual rows, per-person values, names, account IDs, source events, and individual-data exports.
    - The API suppresses ticket/SLA metric cells based on fewer than five unique Jira issues and Confluence activity cells with fewer than five distinct contributing roster members, after applicable date/priority filters; suppressed responses expose no underlying value or threshold basis.
    - T004 date/priority filters remain in the team view, with no person filter or additional minimum-range/preset-window restriction.
  - **Outcome**: The approved team-view payload, minimum group size of five, suppression behavior, and filter policy are recorded under T006 in `spec/specification.md` and in clarification finding 6.

- [x] **T007** Define refresh, freshness, and failure behavior.
  - **Description**: Approve scheduling, cross-source completeness, failure recovery, and user-visible freshness rules.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - The specification defines an operator-managed daily 02:00 UTC schedule, operator-triggered manual refresh, and single-flight behavior that skips and records overlapping triggers.
    - It defines complete success as all required Jira/JSM and Confluence collections succeeding, atomic publication, preservation of the prior complete dataset, and unavailable state if a failed first run leaves no complete dataset.
    - It defines up to three retries after the initial request, exact `Retry-After` handling up to 300 seconds (longer waits fail the current refresh rather than retry early), exponential backoff for network/5xx errors, and no retry for other 4xx errors.
    - It requires the last-complete timestamp and latest attempt status to be shown and marks data stale when the last complete refresh is over 24 hours old.
    - It requires sanitized server-side failure logs and explicitly defers proactive notifications and alert routing to operations/runbook ownership.
  - **Outcome**: Approved refresh schedule, overlap, completion, retry, freshness, and notification-scope rules are recorded under T007 in `spec/specification.md` and clarification findings 10-11.

- [x] **T008** Confirm configuration, retention, and migration scope.
  - **Description**: Decide who maintains non-secret configuration, how long data is retained, and whether the web app replaces CSV/Power BI.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - An operator maintains deployment-managed `config/config.yaml`; startup validation fails closed with field-specific actionable feedback; there is no in-app config editor and secrets remain in environment variables.
    - The effective-dated roster is authoritative; 10 is a planning size, not a hard cap.
    - Historical reporting records and no-longer-needed roster history are purged outside the rolling 90-day window; open in-scope tickets remain in the current snapshot only while open/in scope; refresh metadata is retained for 90 days; backups expire no later than their contained records.
    - React/PostgreSQL replaces Power BI/generated CSVs for the first release; CSV export and continued Power BI support are excluded, with legacy CSV placeholders retired or repurposed only after replacement acceptance.
    - Ticket summaries are not persisted; the first-release exclusions from Module 08 are explicit.
  - **Outcome**: Approved configuration ownership, roster size, retention, migration, summary, and scope-exclusion rules are recorded under T008 in `spec/specification.md` and clarification findings 12-16 and 19.

- [x] **T009** Update and approve the feature specification.
  - **Description**: Incorporate approved decisions into the feature specification and make its scope and acceptance criteria implementation-ready.
  - **Dependencies**: T001-T008.
  - **Acceptance criteria**:
    - Approved decisions T001-T008 are recorded consistently in `spec/specification.md`.
    - No blocking product clarifications remain; Atlassian API research and measurable quality targets are explicitly deferred to T021 and T033 before source integration/final acceptance.
    - User stories, functional/non-functional requirements, entities, retention, and first-release exclusions are consistent.
  - **Outcome**: The specification is approved for implementation; deferred plan/acceptance items remain explicit and are not assumed as completed requirements.

## Phase 1: Backend Setup (Database and API Skeleton)

- [x] **T010** Create backend and shared package manifests and scripts.
  - **Description**: Configure the Node.js/TypeScript workspace packages and repeatable developer commands for the API and shared types.
  - **Dependencies**: None.
  - **Acceptance criteria**:
    - `apps/api/` and `packages/shared/` have buildable TypeScript package configuration.
    - Root/package scripts support backend build, type-check, lint, and tests.
    - The chosen package manager and workspace commands are documented and work from a clean install.

- [x] **T011** Add Dockerized PostgreSQL 15 for local development.
  - **Description**: Provide a local PostgreSQL service and connection settings suitable for development and automated tests.
  - **Dependencies**: T010.
  - **Acceptance criteria**:
    - A documented command starts PostgreSQL 15 with a persistent local development volume and health check.
    - Database credentials are supplied locally and are not committed.
    - The API can connect to the database using environment-based configuration.

- [x] **T012** Establish migrations and the approved initial schema.
  - **Description**: Add reviewable database migrations and create the approved initial domain schema.
  - **Dependencies**: T009, T011.
  - **Acceptance criteria**:
    - A versioned migration tool is configured and its usage is documented.
    - The initial schema reflects approved entities, stable keys, relationships, and retention rules, and does not persist ticket summaries.
    - A clean database can be migrated successfully, and migration failure is surfaced.
  - **Outcome**: Added the versioned PostgreSQL migration runner and initial snapshot/reporting schema; verified migration, repeat execution, rollback, and explicit failure behavior against local PostgreSQL.

- [x] **T013** Complete the Express API skeleton.
  - **Description**: Provide a running Express server with route registration, health checks, and standard error handling.
  - **Dependencies**: T010.
  - **Acceptance criteria**:
    - The server starts and registers the existing route structure without implementing feature metrics.
    - Health/readiness and consistent not-found/error handling are available.
    - API errors do not expose credentials or unnecessary personal data.

- [x] **T014** Add server configuration and secret safeguards.
  - **Description**: Validate server configuration and ensure Atlassian credentials are only available to server-side code.
  - **Dependencies**: T010.
  - **Acceptance criteria**:
    - Required non-secret configuration is loaded from `config/config.yaml` and validated at startup with field-specific actionable errors; invalid configuration fails closed.
    - Atlassian credentials are read only by the backend from environment variables.
    - `.env.example` contains placeholders only, local secret files are ignored, and credentials are absent from logs.
  - **Outcome**: Added strict YAML configuration validation for source URLs, JQL, spaces, and effective-dated roster; API startup fails closed when the local config is missing or invalid. Added safe example configuration and ignored the operator-managed local file.

- [x] **T015** Verify backend foundation checks.
  - **Description**: Establish automated verification for backend compilation, static checks, startup, and database connectivity.
  - **Dependencies**: T011-T014.
  - **Acceptance criteria**:
    - Backend build, type-check, lint, and unit tests pass.
    - Automated tests verify API startup, database connectivity, and migration execution.
    - The backend skeleton runs without Atlassian credentials or live source data.
  - **Outcome**: Backend workspace checks pass. Added a disposable-database integration command that verifies API database connectivity, fresh migration/rollback, and explicit migration failure behavior without Atlassian credentials or source data.

## Phase 2: Frontend Setup (UI Skeleton and Routing)

- [x] **T016** Configure the React 18/Vite frontend package.
  - **Description**: Set up the frontend package and its local build, validation, and test commands.
  - **Dependencies**: T010.
  - **Acceptance criteria**:
    - `apps/web/` builds and has type-check, lint, and test scripts.
    - The frontend can run locally without Atlassian credentials or production data.
    - Browser configuration contains no Atlassian secrets.

- [x] **T017** Add application shell and required routes.
  - **Description**: Build the shared page shell and navigation for overview, private people, and team routes.
  - **Dependencies**: T016.
  - **Acceptance criteria**:
    - Navigation and shared layout render routes for overview, private people, and team views.
    - Each route renders a placeholder page and supports direct navigation.
    - Authentication-related UI does not imply authorization before the approved auth design is implemented.

- [ ] **T018** Establish the frontend API-client boundary.
  - **Description**: Connect browser features to the Express API through typed shared contracts, without direct Atlassian calls.
  - **Dependencies**: T013, T015, T016.
  - **Acceptance criteria**:
    - Frontend requests use `apps/web/src/api/` and shared contracts from `packages/shared/`.
    - Shared request/response contracts are defined for overview metrics, people metrics, team aggregates, refresh status, and errors before feature APIs are implemented.
    - Source-system URLs and Atlassian credentials are not used in browser code.
    - API failure responses are surfaced to the UI rather than converted to success-shaped empty data.

- [ ] **T019** Add shared UI state and filter placeholders.
  - **Description**: Create reusable UI states and placeholder filter controls for later feature slices.
  - **Dependencies**: T015, T017.
  - **Acceptance criteria**:
    - Reusable loading, empty, error, stale-data, and access-denied states are available.
    - Date, priority, and person filter placeholders can be rendered on their appropriate routes.
    - The UI skeleton does not yet calculate metrics or claim server-side access control.

- [ ] **T020** Verify frontend foundation checks.
  - **Description**: Verify the frontend builds, routes render, and browser requests use the API-client boundary.
  - **Dependencies**: T016-T019.
  - **Acceptance criteria**:
    - Frontend build, type-check, lint, and tests pass.
    - Route tests verify all required pages render.
    - Tests verify the API-client boundary is used and no source API is called directly by the browser.

## Phase 3: Feature Implementation (One Feature at a Time)

Complete each feature slice and its acceptance tests before moving to the next. Shared transport and refresh primitives may be implemented once and reused.

### Shared refresh foundation

- [ ] **T021** Implement resilient Atlassian HTTP client primitives.
  - **Description**: Implement reusable source-client behavior for pagination, response validation, rate limiting, and safe error reporting.
  - **Dependencies**: T009, T013-T015.
  - **Acceptance criteria**:
    - Pagination is followed until completion or an explicit source error occurs.
    - HTTP 429 responses respect `Retry-After` and retries are bounded.
    - External responses are validated and transformed through explicit field allowlists.
    - Fixture tests cover pagination, rate limits, malformed responses, missing fields, and source failures.
    - Before implementation, verify current Jira/JSM/Confluence API behavior, least-privilege permissions, request-volume assumptions, cache/invalidation needs, and measured refresh duration for expected use; document findings without inventing stakeholder quality targets.
    - Required Atlassian permissions are documented and limited to the approved read-only data needs.

- [ ] **T022** Implement refresh orchestration and safe publication.
  - **Description**: Coordinate scheduled source refreshes, prevent duplicate/overlapping work, and publish only complete datasets.
  - **Dependencies**: T007, T012, T021.
  - **Acceptance criteria**:
    - Refresh runs are serialized or otherwise protected from overlapping writes.
    - Repeating a refresh with unchanged fixture data does not create duplicates.
    - A failed or partial source run leaves the last complete dataset available and records an unsuccessful outcome.
    - Refresh status supports the approved current, stale, unavailable, and failed states.
    - The approved daily schedule can be exercised deterministically in tests.
    - Expired reporting rows, no-longer-needed roster history, and refresh-attempt metadata are purged according to FR-021; tests verify the 90-day boundaries and SC-009.

### Feature slice 1: Jira ticket overview

- [ ] **T023** Implement Jira ticket retrieval and persistence.
  - **Story**: US1, US4.
  - **Description**: Collect Jira issues using the approved scope and persist the approved ticket fields with stable identities.
  - **Dependencies**: T002, T003, T012, T021, T022.
  - **Acceptance criteria**:
    - Jira requests use the approved non-date JQL scope; historical selection uses `created` or latest `resolutiondate` within 90 days, while the separate backlog selection includes every in-scope open issue regardless of age.
    - Stored ticket fields match the approved allowlist and do not contain descriptions.
    - The assignee at the latest resolution is recovered from issue history and persisted for approved person-level attribution.
    - Stable keys prevent duplicate tickets across repeated refreshes.
    - Fixture tests cover empty results, pagination, missing assignees, unknown priorities, and older open tickets.

- [ ] **T024** Implement ticket metrics, API responses, and overview UI.
  - **Story**: US1.
  - **Description**: Deliver created-versus-resolved trends and current backlog from the API through the overview page.
  - **Dependencies**: T002-T004, T018, T019, T023.
  - **Acceptance criteria**:
    - Created-versus-resolved trends use Jira's `created` and latest `resolutiondate` fields, count each issue once, and treat reopened issues as open until re-resolved.
    - Created-versus-resolved trends and current backlog match approved fixture examples.
    - Date and priority filters follow the approved filter matrix.
    - The overview handles no matching records without invalid counts or percentages.
    - API, metric, and UI tests cover success, empty, and source-data failure states.

### Feature slice 2: SLA compliance

- [ ] **T025** Implement JSM SLA retrieval and persistence.
  - **Story**: US1, US4.
  - **Description**: Retrieve relevant JSM SLA measurements and persist them against their Jira tickets.
  - **Dependencies**: T002, T021-T024.
  - **Acceptance criteria**:
    - Relevant SLA measurements are retrieved and linked to their tickets.
    - Stored fields match the approved allowlist and stable keys prevent duplicates.
    - When an active ongoing cycle and completed cycles coexist for a ticket/SLA, the active cycle is selected; otherwise the latest completed cycle is selected.
    - Fixture tests cover multiple SLA goals, ongoing goals, missing or incomplete records, and rate limits.

- [ ] **T026** Implement the SLA metric and overview card.
  - **Story**: US1.
  - **Description**: Calculate the approved SLA compliance measure and present it on the overview with agreed filters.
  - **Dependencies**: T002, T004, T024, T025.
  - **Acceptance criteria**:
    - The compliance result matches approved examples, including the denominator, multi-goal combination, cycle selection, ongoing/missing rules, and separate missing-data reporting.
    - Date and priority filters follow the approved filter matrix.
    - Empty or incomplete SLA data is represented according to the specification and is never presented as a valid current percentage.

### Feature slice 3: Confluence activity

- [ ] **T027** Implement Confluence event retrieval and persistence.
  - **Story**: US2, US4.
  - **Description**: Collect and store the approved page creation, edit, and comment events from configured Confluence spaces.
  - **Dependencies**: T005, T012, T021, T022, T026.
  - **Acceptance criteria**:
    - Version 1 creates one `page_created` event and each later version creates one `page_edited` event using the version timestamp and author, deduplicated by page ID and version number.
    - Each source-returned comment and reply creates one event using its original creation timestamp and author; edits create no event, previously collected events survive later deletion, and comment IDs prevent duplicates.
    - Authors are attributed through effective-dated roster membership on the event date; events without an eligible roster match are excluded from metrics and counted only in restricted refresh diagnostics.
    - Stored activity contains only approved metadata and no page body or comment body.
    - Stable event keys prevent duplicates across repeated refreshes.
    - Fixture tests cover initial and later page versions, comments/replies, edits/deletions, effective-dated roster changes, unmapped/outside-roster authors, and pagination.

### Feature slice 4: Private people view

- [ ] **T028** Implement server-side authorization and per-person metrics.
  - **Story**: US2.
  - **Description**: Protect individual-level API data and calculate approved ticket and Confluence activity by roster member.
  - **Dependencies**: T001, T005, T023, T024, T027.
  - **Acceptance criteria**:
    - Only the approved Delivery Manager identity can retrieve individual-level data.
    - Direct unauthorized API requests return a denied response with no person-level payload.
    - Ticket resolutions are attributed to the assignee at the latest resolution, recovered from issue history; ticket and Confluence counts per person match approved examples and filter behavior.
    - Displayed counts are labeled as operational context and are not ranked or scored.

- [ ] **T029** Complete private people view UI.
  - **Story**: US2.
  - **Description**: Present per-person metrics and filters only through the authorized people-view experience.
  - **Dependencies**: T018, T019, T028.
  - **Acceptance criteria**:
    - Authorized users can view person-level ticket and Confluence metrics.
    - Person, date, and priority filters follow the approved filter matrix.
    - Unauthorized, loading, empty, stale, and failed states are displayed according to the specification.

### Feature slice 5: Shareable team view

- [ ] **T030** Implement the privacy-safe team aggregate API and UI.
  - **Story**: US3.
  - **Description**: Deliver team-level aggregate results with approved privacy controls and no individual-level data.
  - **Dependencies**: T001, T006, T024, T026-T029.
  - **Acceptance criteria**:
    - The API returns only approved team aggregates and enforces suppression after applicable filters: ticket/SLA cells require at least five unique Jira issues, and Confluence activity cells require at least five distinct contributing roster members.
    - Suppressed responses expose only a suppression state, with no metric value, contributor/issue count, SLA numerator or denominator, or constituent records.
    - Responses contain no Atlassian account IDs, display names, individual records, per-person values, or source events; the team view uses only the aggregate API and supports approved date/priority filters without a person filter or individual-data export.
    - Automated tests verify aggregate correctness, low-cell suppression, and denial of direct individual-data access.

## Phase 4: Integration and Testing

- [ ] **T031** Run full-stack integration tests.
  - **Description**: Verify the completed frontend, API, refresh workflow, and database together using safe test fixtures.
  - **Dependencies**: T021-T030.
  - **Acceptance criteria**:
    - The frontend, API, refresh workflow, and PostgreSQL work together using synthetic/sanitized source fixtures.
    - Tests cover both-source success, one-source failure, database failure, refresh recovery, and last-complete-data preservation.
    - Clean database migration and application startup pass using the documented Docker setup.

- [ ] **T032** Verify security and privacy boundaries end to end.
  - **Description**: Exercise authorization and sensitive-data protections through direct API requests and rendered views.
  - **Dependencies**: T028, T030, T031.
  - **Acceptance criteria**:
    - Private endpoints reject unauthorized direct requests.
    - Team-view responses and rendered output contain no individual-level data and display suppressed states without exposing low-cell values or their threshold basis.
    - Credentials and prohibited source payload fields are absent from browser bundles, stored reporting rows, and logs.

- [ ] **T033** Run end-to-end acceptance and usability checks.
  - **Description**: Validate the complete user journeys, filters, failure states, accessibility, and agreed quality targets.
  - **Dependencies**: T024, T026, T029-T032.
  - **Acceptance criteria**:
    - Each user story's independent test and acceptance scenarios pass.
    - Date, priority, and person filter results match the approved fixtures.
    - Empty, stale, unavailable, and failed-refresh states are verified.
    - Supported browsers/devices and measurable accessibility, performance, and availability targets are agreed before acceptance and pass.

- [ ] **T034** Complete operations documentation and release review.
  - **Description**: Prepare operating and release documentation and confirm implementation traceability and stakeholder readiness.
  - **Dependencies**: T031-T033.
  - **Acceptance criteria**:
    - Configuration, secret provisioning, refresh schedule, monitoring, troubleshooting, backup/restore, and release steps are documented; backup expiry does not outlast the records contained.
    - Every feature requirement maps to a passing test or documented operational check.
    - After the web replacement is accepted, legacy CSV placeholders are retired or repurposed according to the approved first-release scope.
    - No blocking clarification remains and product/operations owners accept the release boundaries.

## Dependency and Sequencing Notes

- T001-T009 resolve or record specification decisions. T010-T020 may proceed as scaffolding while decisions are pending; domain-specific schema and feature tasks depend on T009.
- Phase 1 verification (T015) gates remaining Phase 2 integration/state work (T018-T020); the already-completed package and route scaffolds (T016-T017) are retained as setup work. Phase 2 precedes feature UI work in Phase 3.
- Phase 3 feature slices are intentionally sequential: Jira overview, SLA, Confluence activity, private people view, then team aggregate view.
- Phase 4 depends on all feature slices. Do not treat successful compilation alone as acceptance.
- All routine tests use synthetic or sanitized fixtures; production Atlassian credentials and production data are not test dependencies.
