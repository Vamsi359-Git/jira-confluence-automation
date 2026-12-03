# Feature Specification: Jira/Confluence Contributor Analytics Dashboard

**Feature Branch**: Not assigned (project-level specification)

**Created**: 2026-12-03

**Status**: Approved for implementation

**Input**: Adapt the Module 08 Contributor Analytics Dashboard specification into a web application using the project's React 18, Vite, Node.js, Express, and PostgreSQL 15 via Docker baseline.

**Source Specification**: [Module 08 project specification](../work/module03-task/project_spec.md)

**Constitution**: [Project constitution](./constitution.md)

## Summary and Scope

The application helps a Delivery Manager monitor delivery and SLA outcomes for a 10-person Managed Service team, with Jira Service Management Cloud data shown alongside Confluence contribution activity for context.

The application provides a delivery overview, an access-restricted per-person view, and a shareable team-level view. It collects a fixed rolling 90-day historical dataset, refreshes daily, and separately includes all currently open issues in the configured Jira scope for the current backlog. It supports filtering by date range, person where authorized, and ticket priority.

This specification adopts the web-application direction in the project constitution. It assumes the React dashboard replaces Power BI as the primary user interface and PostgreSQL replaces generated CSV files as the application's reporting data store. This is an intentional change from the Module 08 source architecture; preserve its metric definitions, privacy constraints, and data-minimization requirements unless a reviewed requirement changes them.

### First-release exclusions

- CSV delivery/export and continued Power BI support; React/PostgreSQL is the first-release product.
- Ticket-to-knowledge linking, documentation freshness checks, backlog-ageing metrics, and separate reopened-ticket analytics. Reopened-ticket state handling in T002 remains required.
- Response/resolution duration statistics outside the two approved SLA measures.
- Proactive refresh-failure notifications; show status in the dashboard and leave alert routing to operations/runbook ownership.

## User Scenarios & Testing

### User Story 1 - Review delivery and SLA overview (Priority: P1)

As the Delivery Manager, I want a single overview of SLA compliance, ticket flow, and current backlog so I can monitor delivery health for the configured team and date range.

**Why this priority**: The overview provides the primary operational value of the dashboard.

**Independent Test**: Load a sanitized fixture with tickets and SLA outcomes across multiple dates and priorities, then verify the overview values and date filtering.

**Acceptance Scenarios**:

1. **Given** a successful refresh with tickets and SLA data, **When** an authorized Delivery Manager opens the overview, **Then** the page shows SLA compliance, created-versus-resolved volume over time, and the current open-ticket count.
2. **Given** a selected date range within the available reporting window, **When** the Delivery Manager applies it, **Then** time-based ticket, SLA, and Confluence results follow the approved date-filter rules in FR-010 and FR-017.
3. **Given** the selected range contains no matching records, **When** the overview is displayed, **Then** it shows an explicit empty state and does not present an invalid percentage or stale result as current.

### User Story 2 - Review individual contributions privately (Priority: P2)

As the Delivery Manager, I want to view ticket resolutions and Confluence activity by team member so I can understand team activity in context without turning counts into performance scores.

**Why this priority**: Individual detail is useful for operational context but must remain restricted and secondary to team delivery outcomes.

**Independent Test**: Use a fixture with multiple roster members and activity types; verify private-view values and that unauthorized requests cannot retrieve them.

**Acceptance Scenarios**:

1. **Given** an authorized Delivery Manager, **When** they open the private people view, **Then** they can see ticket resolutions and page-created, page-edited, and comment counts by person.
2. **Given** the private view, **When** the Delivery Manager filters by person, date range, or ticket priority, **Then** only matching records contribute to the displayed results.
3. **Given** a user without permission to see individual data, **When** they request the private view or its data, **Then** the request is denied and no per-person data is returned.
4. **Given** per-person counts are shown, **When** the page is rendered, **Then** it identifies the counts as context and does not rank or score team members.

### User Story 3 - Share team-level results (Priority: P2)

As an authenticated organization user, I want a shareable team view so I can understand aggregate delivery and activity without seeing individual performance details.

**Why this priority**: Stakeholders need a useful summary that respects the privacy boundary for individual data.

**Independent Test**: Request the team view using a fixture with several team members; verify aggregate metrics and inspect the response for individual identifiers or per-person values.

**Acceptance Scenarios**:

1. **Given** a successful refresh, **When** an authenticated organization user opens the team view, **Then** it shows team-level aggregates for the configured date range and priority.
2. **Given** the team view, **When** data is returned to the browser, **Then** it contains only the approved team-level metrics and no individual rows, per-person values, names, Atlassian account IDs, or source events.
3. **Given** the team view, **When** an authenticated organization user filters by date range or ticket priority, **Then** each compatible aggregate reflects the filter and applies the approved suppression rule; priority applies only to Jira metrics.
4. **Given** a filtered team metric cell based on fewer than five distinct contributing roster members for Confluence activity or fewer than five unique Jira issues for ticket/SLA metrics, **When** the team API returns the result, **Then** it marks the cell as suppressed without returning the metric value, contributor/issue count, SLA numerator or denominator, or constituent records.

### User Story 4 - Keep dashboard data current (Priority: P1)

As the Delivery Manager, I want source data refreshed daily and safely repeatable so the dashboard reflects a current rolling reporting window without duplicate or partially replaced data.

**Why this priority**: Dashboard metrics are only useful when their source data is complete, current, and consistent.

**Independent Test**: Run refresh twice against identical paginated fixtures, including a simulated rate limit; verify the data remains complete and unique after both runs.

**Acceptance Scenarios**:

1. **Given** valid source configuration and credentials, **When** the operator-managed daily refresh runs at 02:00 UTC or an operator starts a manual one-off refresh, **Then** it collects historical Jira/JSM and Confluence data for the fixed rolling 90-day window and separately retrieves all currently open Jira issues in the configured scope, regardless of age, for the current backlog.
2. **Given** the same source data is refreshed more than once, **When** each refresh completes, **Then** repeated records are not duplicated.
3. **Given** any required Jira/JSM or Confluence collection fails, **When** the refresh ends, **Then** it does not publish partial data, preserves the last complete dataset, and reports the failed attempt; if there is no previous complete dataset, it publishes nothing and shows data as unavailable.
4. **Given** a refresh is already running, **When** another scheduled or manual trigger occurs, **Then** the new trigger is skipped and recorded without starting a concurrent refresh.

### Edge Cases

- Atlassian credentials are absent, invalid, expired, or lack access to a configured project or Confluence space.
- Jira or Confluence returns many pages, a rate limit, an empty page, or a malformed response.
- A source is unavailable during refresh, or only one of the source systems completes successfully.
- A ticket has no assignee, no resolution date, an unknown priority, or a status inconsistent with its resolution field.
- An SLA is ongoing, missing, duplicated, or reports an outcome that cannot be classified.
- A Confluence page has no qualifying version in the reporting window, a comment was deleted before collection, or an activity author was not on the roster at the event date.
- A team roster entry or configured JQL filter is invalid.
- The reporting window contains no matching records, or dates cross a time-zone boundary.
- A stakeholder attempts to access individual data through the team view or by calling a backend endpoint directly.

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow an operator to maintain deployment-managed non-secret configuration in `config/config.yaml` for Jira and Confluence base URLs, the non-date Jira JQL scope, included Confluence spaces, and the effective-dated team roster. The API MUST validate configuration at startup and fail closed with a field-specific actionable error when it is invalid. The system MUST NOT provide an in-app configuration editor. Credentials MUST remain in server-side environment variables and MUST NOT be placed in this file. The historical reporting window MUST be fixed at 90 days and MUST NOT be operator-configurable.
- **FR-002**: System MUST retrieve historical Jira tickets matching the configured non-date JQL scope when their `created` date or latest `resolutiondate` falls within the fixed rolling 90-day window. It MUST separately retrieve all issues classified as open under FR-018 that match the same JQL scope, regardless of age, for the current backlog. It MUST retain only the required ticket fields: issue key, priority, status, current assignee account ID, assignee account ID at the latest resolution, created date, latest `resolutiondate`, and resolved state derived from Jira's resolution and `resolutiondate` fields. It MUST NOT persist ticket summaries.
- **FR-003**: System MUST retrieve JSM SLA measurements for relevant requests and retain the issue key, SLA name, goal duration, elapsed duration, breached state, and ongoing state.
- **FR-004**: System MUST retrieve Confluence page creation, page edit, and comment activity for the configured spaces and reporting window. Page version 1 MUST produce one `page_created` event and each later version MUST produce one `page_edited` event, using the version timestamp and author. Each source-returned comment and reply MUST produce one `comment` event using its original creation timestamp and author; edits MUST NOT create new activity, and a previously collected event MUST remain if its comment is later deleted. Comments deleted before collection may be unavailable from the source. Page-version events MUST be deduplicated by page ID and version number; comment events MUST be deduplicated by comment ID. Retain only the activity date, person ID, activity type, page ID, space key, and stable event key needed for deduplication.
- **FR-005**: System MUST use an effective-dated team roster to map Atlassian account IDs to display names and determine membership on each event date. Roster intervals MUST be start-inclusive and end-exclusive. The roster entry active on the event date MUST supply the display name and membership status. Roster changes MUST apply from their effective date without changing historical attribution; events from members who later leave MUST remain attributed in the 90-day history. Events without a roster match active on the event date MUST be excluded from per-person and team totals and reported only as an aggregate count in restricted refresh diagnostics, without account IDs or silent reassignment.
- **FR-006**: System MUST refresh historical reporting data once daily at 02:00 UTC using an operator-managed schedule and MUST support an operator-triggered manual one-off refresh. Only one refresh may run at a time; any overlapping trigger MUST be skipped and recorded. A refresh MUST use the fixed rolling 90-day historical window and MUST include all in-scope open Jira issues, regardless of age, in the separate current-backlog snapshot. Repeating a refresh with unchanged source data MUST NOT create duplicates or inconsistent relationships.
- **FR-007**: System MUST handle API pagination and HTTP 429 responses and MUST respect `Retry-After`. For each request, it MUST allow up to three retries after the initial attempt for HTTP 429, network, or HTTP 5xx failures. For HTTP 429, it MUST wait for `Retry-After` when the requested wait is at most 300 seconds; if the requested wait is longer, it MUST fail the current refresh rather than retry early. Network and HTTP 5xx retries MUST use exponential backoff. Other HTTP 4xx responses MUST NOT be retried. A refresh MUST report failures that could make the resulting data incomplete.
- **FR-008**: System MUST display SLA compliance, created-versus-resolved ticket volume over time, and current open-ticket count on the delivery overview. Created-ticket counts MUST use Jira's created date. Resolved-ticket counts MUST use Jira's latest `resolutiondate` and count each issue at most once; an issue reopened by clearing its resolution is open and is not counted as resolved again until re-resolved.
- **FR-009**: System MUST display ticket resolutions per person and Confluence page-created, page-edited, and comment activity per person only in the restricted people view. A resolved ticket MUST be attributed to the assignee recorded at its latest transition into a resolved state in Jira issue history, not to the current assignee or transition actor.
- **FR-010**: System MUST interpret selected start and end dates as inclusive UTC calendar dates, using the timestamp interval from start-of-start-date inclusive to start-of-day-after-end-date exclusive. Ticket trends MUST use daily UTC buckets. The date filter MUST apply to created-ticket counts by `created`, resolved-ticket counts by latest `resolutiondate`, and Confluence events by activity date. SLA date filtering MUST use the ticket's `created` date as specified in FR-017. Priority MUST filter Jira ticket metrics, including current backlog, but MUST NOT filter Confluence activity. In the restricted people view, the person filter MUST match the assignee at latest resolution for ticket-throughput metrics and the event author for Confluence metrics. The team view MUST NOT provide a person filter. Current backlog MUST represent current state independent of the selected date range, while still responding to priority. All filters MUST operate within the available 90-day historical window where applicable.
- **FR-011**: System MUST authenticate application users through organization SSO using OIDC or SAML, separately from the backend's Atlassian API authentication. The private people view and its underlying data MUST be accessible only to users authorized for the Delivery Manager role. Role authorization MUST use trusted organization identity or group information mapped by server-side configuration; the application MUST NOT trust role information supplied by browser requests.
- **FR-012**: System MUST provide a shareable team view accessible to authenticated organization users; a shared URL MUST NOT bypass SSO authentication or access rules. The view and its data interface MUST contain only overall SLA compliance, created/resolved ticket totals and trends, current open-ticket total, and aggregate Confluence page-created, page-edited, and comment counts. They MUST NOT return individual rows, per-person values, names, Atlassian account IDs, or source events. The team view MUST NOT provide a person filter or individual-data export. For each metric cell after the applicable date and priority filters, the system MUST suppress ticket/SLA results based on fewer than five unique Jira issues and Confluence activity results with fewer than five distinct contributing roster members. A suppressed result MUST expose only a suppression state, not the underlying value, contributor/issue count, SLA numerator or denominator, or constituent records. The API MUST enforce suppression before returning data to the browser.
- **FR-013**: System MUST label activity and throughput figures as context and MUST NOT present them as performance rankings or scores.
- **FR-014**: System MUST NOT collect or persist Jira ticket descriptions, Confluence page bodies, or unrelated source-response fields.
- **FR-015**: System MUST read Atlassian credentials from server-side environment variables and MUST NOT expose them to the browser, store them in application configuration, or write them to logs.
- **FR-016**: System MUST publish a refresh only after all required Jira/JSM and Confluence collections complete successfully. If a refresh fails, it MUST preserve the last known complete dataset and report the latest attempt as failed. If no complete dataset exists, the interface MUST show data as unavailable and MUST NOT publish partial results. The interface MUST show the timestamp of the last complete refresh and the latest attempt status; it MUST mark the dataset stale when the last complete refresh is more than 24 hours old.
- **FR-017**: System MUST calculate SLA compliance using the `Time to first response` and `Time to resolution` SLA types. For each ticket and SLA type, it MUST use the active ongoing cycle when present; otherwise, it MUST use the latest completed cycle. An ongoing cycle meets its goal only when elapsed time is less than or equal to goal time at refresh; a completed cycle meets its goal only when it is not breached. When a date range is selected, a ticket's SLA measurements MUST be included only when its Jira `created` date falls within that range. A ticket is eligible for the denominator only when it has a valid measurement for both selected SLA types, is counted once, and is compliant only when both goals are met. Missing or incomplete measurements MUST be excluded from the denominator and reported separately. If no tickets are eligible, the dashboard MUST show an unavailable/"n/a" result rather than an invalid percentage.
- **FR-018**: System MUST classify a ticket as resolved only when Jira's resolution field is non-null and `resolutiondate` is present; otherwise it MUST classify the ticket as open. Jira status labels alone MUST NOT override this rule. A reopened ticket whose resolution is cleared remains open until resolution is set again.
- **FR-019**: System MUST attribute each currently resolved ticket to the assignee recorded at its latest transition into a resolved state in Jira issue history. Throughput counts each ticket once, using its latest `resolutiondate`; the transition actor and current assignee MUST NOT be substituted for the assignee at resolution.
- **FR-020**: System MUST use UTC as the reporting time zone for date filters, activity dates, and daily trend buckets.
- **FR-021**: System MUST retain historical Jira, SLA, and Confluence reporting records only while they are required for the fixed rolling 90-day reporting window. It MUST retain each in-scope open Jira issue in the current-backlog snapshot regardless of age only while it remains open and in scope. After an issue is no longer open or in scope, it MUST be retained only while it qualifies for the 90-day historical dataset under FR-002, then purged. It MUST purge expired Confluence activity and roster-history entries no longer needed for retained events. It MUST retain refresh-attempt metadata for 90 days, then purge it. Backups MUST expire no later than the records they contain.

### Non-Functional Requirements and Constraints

- **NFR-001**: The approved technology baseline is React 18 with Vite, Node.js with Express, and PostgreSQL 15 run via Docker, as defined in the project constitution. Detailed technical design belongs in the implementation plan.
- **NFR-002**: Related records MUST remain referentially consistent, and refresh writes MUST be atomic from the perspective of dashboard readers.
- **NFR-003**: Data collection and persistence MUST follow least privilege and data-minimization principles.
- **NFR-004**: Routine tests MUST use synthetic or sanitized fixtures and MUST NOT require production Atlassian credentials or production data.
- **NFR-005**: The dashboard MUST support viewing the rolling 90-day dataset and selecting at least a 30-day date range within it.

### Key Entities

- **Ticket**: A Jira issue in scope, identified by issue key and containing only the approved priority, status, current assignee, assignee at latest resolution, created/resolved dates, and resolved state; summaries are not persisted.
- **SLA Measurement**: A named SLA goal and its elapsed duration, breach state, and ongoing state for a ticket.
- **Team Member**: An effective-dated roster entry mapping an Atlassian account ID to a display name and membership interval.
- **Confluence Activity**: A page-version or comment-creation event identified by a stable event key and containing only its timestamp, original author, activity type, page ID, and space key.
- **Reporting Window**: The fixed rolling 90-day interval used for historical data collection and dashboard filtering; current backlog is a separate snapshot of all in-scope open issues regardless of age.
- **Refresh Attempt**: A refresh run identified by its start/completion timestamps, status, and permitted aggregate diagnostics; retain for 90 days without raw source responses, credentials, or account IDs.

## Success Criteria

### Measurable Outcomes

- **SC-001**: For a known fixture dataset, all displayed ticket and Confluence counts match the expected source events after pagination and filtering.
- **SC-002**: For a known SLA fixture, the displayed compliance percentage and separately reported missing/incomplete measurement count match the approved denominator, multi-goal, cycle-selection, ongoing, and missing-measurement rules in FR-017.
- **SC-003**: Repeating a successful refresh with identical fixture data leaves record counts and relationships unchanged and creates no duplicate business records.
- **SC-004**: A simulated HTTP 429 response is retried according to `Retry-After`, and all available fixture pages are collected without silent omissions.
- **SC-005**: Automated authorization and team-view tests show that unauthorized users receive no individual-level records, the team API returns only approved aggregates, and each metric cell below the FR-012 threshold is suppressed without exposing its value, contributor/issue count, SLA numerator or denominator, or constituent records.
- **SC-006**: Stored reporting records contain none of the ticket-description or page-body fixture values.
- **SC-007**: A failed or partial refresh does not replace the last complete dataset and is not presented as a successful current refresh.
- **SC-008**: Date, priority, and person-filter results match the approved metric-specific fixture matrix in FR-010. Current backlog remains independent of date filtering and responds to priority filtering.
- **SC-009**: Retention tests show that expired historical records and unnecessary roster history are purged; open tickets outside the historical window remain only while open and in scope, while tickets still eligible under FR-002 remain only for that window; refresh-attempt metadata older than 90 days is purged; and backup expiry does not outlast the records it contains.

## Approved Decisions

### T001 - Application authentication and audience (approved 2026-12-03)

- Application users authenticate through organization SSO using OIDC or SAML.
- Only users authorized for the Delivery Manager role may access the private people view and its underlying data. The role is derived from trusted organization identity or group information mapped by server-side configuration.
- Authenticated organization users may access the team aggregate view.
- The team view may be shared by URL, but sharing does not bypass authentication or access rules.

### T002 - Ticket and SLA metric definitions (approved 2026-12-03)

- SLA compliance includes `Time to first response` and `Time to resolution`. Each eligible ticket contributes once to the denominator only when both selected SLA types have valid measurements; it is compliant only when both goals are met.
- For each ticket/SLA type, use an active ongoing cycle when present; otherwise use the latest completed cycle. An ongoing cycle meets its goal when `elapsed_ms <= goal_ms` at refresh; a completed cycle meets its goal when it is not breached. Missing or incomplete measurements are excluded from the denominator and reported separately. If there are no eligible tickets, display `n/a`.
- Ticket creation uses Jira's `created` date. Resolution uses Jira's latest `resolutiondate`, counts each issue once, and attributes a currently resolved issue to its assignee at the latest transition into resolved state, recovered from issue history. Reopened issues are open until resolution is set again.
- Jira's resolution field is authoritative for current state: a ticket is resolved only when resolution is non-null and a resolution date exists; otherwise it is open. Status labels alone do not override this rule.

### T003 - Jira scope and reporting-window behavior (approved 2026-12-03)

- Historical ticket data uses a fixed rolling 90-day window and includes issues matching the configured non-date JQL scope when their `created` date or latest `resolutiondate` is within that window. The reporting window is not operator-configurable.
- Current backlog uses a separate query for all issues classified as open under FR-018 and matching the same non-date JQL scope, regardless of age. Retention and deletion for older open-ticket records remain subject to T008.

### T004 - Date and filter semantics (approved 2026-12-03)

- UTC is the reporting timezone. Selected start and end dates are inclusive UTC calendar dates, implemented as a timestamp interval from the start of the selected start date inclusive to the start of the day after the selected end date exclusive. Ticket trends use daily UTC buckets.
- Date filtering uses Jira `created` for created-ticket counts and SLA inclusion, latest `resolutiondate` for resolved-ticket counts, and activity date for Confluence events.
- Priority filters Jira ticket metrics, including current backlog, but not Confluence activity. The restricted people view's person filter matches the assignee at latest resolution for ticket throughput and the author for Confluence events; the team view has no person filter. Current backlog is current state, independent of date range, but responds to priority.

### T005 - Confluence events and roster attribution (approved 2026-12-03)

- Count each Confluence page version once: version 1 is `page_created`, later versions are `page_edited`, using that version's timestamp and author. Deduplicate by page ID and version number.
- Count each source-returned comment and reply once, using its original creation timestamp and author. Edits are not new events; preserve an event already collected if the comment is later deleted. Deduplicate by comment ID. Comments deleted before collection may not be available from the source.
- Use an effective-dated roster and membership on the event date. Preserve historical events for members who later leave. Exclude events with no eligible roster match from per-person and team totals; report only their aggregate count in restricted refresh diagnostics, without account IDs or silent reassignment.
- Interpret roster intervals as start-inclusive and end-exclusive; adjacent intervals for the same account may meet on a boundary date without overlapping.

### T006 - Team-view privacy controls (approved 2026-12-03)

- The team view may display only overall SLA compliance, created/resolved ticket totals and trends, current open-ticket total, and aggregate Confluence page-created, page-edited, and comment counts. It MUST NOT return individual rows, per-person values, names, Atlassian account IDs, source events, or individual-data exports.
- After applicable T004 date and priority filters, suppress each ticket/SLA metric cell based on fewer than five unique Jira issues and each Confluence activity cell with fewer than five distinct contributing roster members. Suppression applies to all displayed values for the cell, including counts and SLA numerators/denominators; expose only a suppressed state, not the value or threshold basis. Enforce this in the API before returning data to the browser.
- Retain T004 date and priority filters, with no person filter and no additional minimum-range or preset-window restriction. This cell-level rule does not add a control against inference from repeated overlapping queries.

### T007 - Refresh, freshness, and failure behavior (approved 2026-12-03)

- Run an operator-managed scheduled refresh daily at 02:00 UTC and allow an operator-triggered manual one-off refresh. Permit only one active refresh; skip and record any overlapping scheduled or manual trigger.
- A refresh is complete only when all required Jira/JSM and Confluence collections succeed. Publish the new dataset atomically only after complete success. On failure, retain the previous complete dataset and report the failed attempt; if the first refresh fails, publish no partial data and show the dashboard as unavailable.
- Allow up to three retries after the initial request for HTTP 429, network, and HTTP 5xx failures. Respect `Retry-After` for HTTP 429 when the wait is at most 300 seconds; if it is longer, fail the current refresh rather than retry early. Use exponential backoff for network and HTTP 5xx retries; do not retry other HTTP 4xx responses.
- Show the last complete refresh timestamp and latest attempt status. Mark the data stale when the last complete refresh is more than 24 hours old; report a failed attempt while preserving the previous complete dataset.
- Show refresh status in the dashboard and record sanitized server-side failure logs. The first release MUST NOT send proactive failure notifications; alert routing is owned by operations and documented in the runbook.

### T008 - Configuration, retention, and first-release scope (approved 2026-12-03)

- An operator maintains deployment-managed non-secret configuration in `config/config.yaml`. Validate it at API startup and fail closed with a field-specific actionable error; provide no in-app configuration editor. Keep credentials in server-side environment variables.
- The effective-dated roster is authoritative and roster-driven; 10 is the current planning size, not a hard limit.
- Retain historical Jira/SLA/Confluence records only for the rolling 90-day reporting window. Keep all in-scope open issues in the current-backlog snapshot regardless of age only while they remain open and in scope; after closure, retain a ticket only while it still qualifies for the 90-day historical data. Purge expired reporting rows and roster history no longer needed by retained events. Retain refresh-attempt metadata for 90 days. Backups must expire no later than the records they contain.
- Do not persist ticket summaries unless a future approved user story requires them.
- React/PostgreSQL replaces Power BI and generated CSVs for the first release. CSV export and continued Power BI support are excluded. Retire or repurpose legacy CSV components only after the web replacement is accepted.
- Exclude ticket-to-knowledge linking, documentation freshness checks, backlog-ageing metrics, separate reopened-ticket analytics, and response/resolution duration statistics outside the approved SLA measures. Reopened-ticket state handling remains required under T002.

## Assumptions

- The team is roster-driven; 10 is the current planning size, not a hard limit. Only users authorized for the Delivery Manager role may access individual-level views.
- Jira/JSM and Confluence are Atlassian Cloud services using the account email and API token provided through environment variables.
- Jira filter, Confluence spaces, roster, and service URLs are supplied in operator-maintained `config/config.yaml` as non-secret configuration.
- Historical data uses a fixed rolling 90-day window; dashboard date filters can select a 30-day range within it. Current backlog includes all in-scope open issues regardless of age.
- The React application replaces Power BI as the primary dashboard, and PostgreSQL replaces the generated CSV files as the application's reporting store. CSV delivery or continued Power BI support is out of scope unless explicitly added.
- The application preserves Module 08 metric scope and privacy requirements; any changed metric definition requires clarification and approval.
- The project constitution's technology baseline is binding; implementation and deployment details will be specified in the plan.

## Deferred Plan and Acceptance Items

The following non-blocking items must be resolved at the indicated implementation/acceptance tasks:

1. Verify Atlassian permissions, API behavior, expected request volume, and refresh duration before source-client implementation (T021).
2. Agree supported browsers/devices and measurable accessibility, performance, and availability targets before final acceptance (T033).
