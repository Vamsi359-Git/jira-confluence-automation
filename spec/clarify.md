# Specification Review: Gaps and Clarifications

**Reviewed**: 2026-12-03

**Status**: Historical review. All P0/P1 findings are resolved by T001-T008. Findings 17-18 are non-blocking plan/acceptance items deferred to T021 and T033.

**Documents reviewed**: [Project constitution](./constitution.md), [feature specification](./specification.md), and the referenced [Module 08 source specification](../work/module03-task/project_spec.md) for traceability.

## Assessment

The feature specification captures the core dashboard, privacy intent, stack, and refresh requirements. T001-T008 have resolved the product decisions recorded in this review. The specification is approved for implementation; API/source research and measurable quality targets remain tracked at T021 and T033.

## P0 - Resolve Before Implementation

### 1. Application authorization and shareability

**References**: Constitution, Core Principle 2; FR-011 and FR-012; User Stories 2 and 3.

The Atlassian API token authenticates the backend to Atlassian; it does not define who can sign in to this application. The specification leaves the dashboard authentication method, Delivery Manager identity source, team-view audience, and team-view authentication open. "Shareable" could mean a team-authenticated page, a public page, or a separately distributed report.

**Resolution (T001, approved 2026-12-03)**: Application users authenticate through organization SSO using OIDC or SAML. Only users with the Delivery Manager role may access the private people view; authenticated organization users may access the team aggregate view. A shareable URL does not bypass authentication or access rules. The role is mapped from trusted organization identity or group information through server-side configuration.

### 2. SLA compliance calculation

**References**: Source specification F1; FR-003, FR-008, and FR-017; SC-002.

The source defines compliance broadly as the share of tickets meeting their SLA targets, but a ticket can have multiple SLA goals. The denominator, included SLA types, handling of ongoing or missing goals, and meaning of "ticket meets its targets" are not defined. SC-002 also depends on an "agreed calculation rule" that is not present yet.

**Resolution (T002, approved 2026-12-03)**: Include `Time to first response` and `Time to resolution`. Count unique eligible tickets; both goals must have valid measurements and both must pass for the ticket to count as compliant. Prefer an active ongoing cycle over completed cycles, otherwise use the latest completed cycle; evaluate ongoing cycles against elapsed versus goal time at refresh and completed cycles by their breached flag. Exclude missing or incomplete measurements from the denominator and report them separately. Show `n/a` when no ticket is eligible.

**Resolution (T004, approved 2026-12-03)**: SLA measurements are included by the ticket's `created` date when a date range is selected; other date/filter behavior is defined in FR-010.

### 3. Ticket-resolution attribution and event counting

**References**: Source specification F2-F3 and `tickets.csv`; FR-002, FR-008, and FR-019.

The source data model includes the current assignee, while the feature calls for tickets resolved per person. The current assignee is not necessarily the person who resolved the ticket. The specification also does not say whether a reopened and later re-resolved ticket counts once or once per resolution, or whether created/resolved series use the ticket's current date fields or historical events.

**Resolution (T002, approved 2026-12-03)**: Count each issue once. Use Jira's `created` date for created counts and latest `resolutiondate` for resolved counts. Attribute currently resolved issues to the assignee at the latest transition into resolved state, recovered from issue history; do not use the current assignee or transition actor. A reopened issue is open until resolution is set again.

### 4. Ticket scope, rolling window, and current backlog

**References**: Source specification N1 and suggested JQL (`updated >= -90d`); FR-002, FR-006, and FR-018; User Story 1.

FR-002 scopes retrieved tickets to a reporting window, while the overview requires a current open-ticket count. If ticket retrieval is limited to issues updated in the last 90 days, an older open ticket that has not changed in that period may be omitted from the current backlog. "Matching the configured filter and reporting window" also does not define whether the window is based on `updated`, `created`, `resolved`, or activity dates.

**Clarify**: Define the Jira issue-selection rule for each metric. In particular, decide whether current backlog requires retrieving all currently open issues in the configured JQL scope, separately from the 90-day history used for trends.

**Resolution (T002 and T003, approved 2026-12-03)**: Use Jira's resolution field as the authoritative state: an issue is resolved only when resolution is non-null and `resolutiondate` is present; otherwise it is open. Status labels alone do not override this rule. Historical trend data includes issues matching the configured non-date JQL scope when `created` or latest `resolutiondate` falls within the fixed rolling 90-day window. A separate current-backlog query includes all matching open issues regardless of age.

### 5. Fixed versus configurable reporting window

**References**: Constitution, Core Principle 3; FR-001 and FR-006; NFR-005; Assumptions.

The constitution says to keep the window at 90 days unless a reviewed specification changes it. FR-001 makes the reporting window operator-configurable, but FR-006 and the assumptions state that it is fixed at 90 days. These requirements conflict.

**Clarify**: Either make the 90-day window fixed for this feature, or explicitly approve a configurable override and define its allowed values and effect on retention and dashboard filters.

**Resolution (T003, approved 2026-12-03)**: Keep the historical reporting window fixed at a rolling 90 days; it is not operator-configurable. The current-backlog query is a separate exception that includes every in-scope open issue regardless of age. Data retention for older open issues remains part of T008.

### 6. Privacy of team aggregates

**References**: Constitution, Core Principle 2; FR-012; User Story 3.

Removing names and Atlassian IDs does not guarantee that an aggregate is anonymous. A small team, narrow date range, priority filter, or very low count may allow a stakeholder to infer one person's activity. The current requirement prohibits individual records but does not define aggregation thresholds or suppression.

**Resolution (T006, approved 2026-12-03)**: The team view may return only overall SLA compliance, created/resolved ticket totals and trends, current open-ticket total, and aggregate Confluence page-created, page-edited, and comment counts. It must not return individual rows, per-person values, names, Atlassian account IDs, source events, or individual-data exports. After applicable T004 date and priority filters, suppress ticket/SLA metric cells based on fewer than five unique Jira issues and Confluence activity cells with fewer than five distinct contributing roster members. A suppressed cell exposes only a suppression state, not its value, contributor/issue count, SLA numerator or denominator, or constituent records; the API enforces suppression before returning data. Retain T004 date and priority filters, with no person filter or additional minimum-range/preset-window restriction. This cell-level rule does not prevent inference from repeated overlapping queries.

## P1 - Resolve for Testable Requirements

### 7. Date, time-zone, and chart semantics

**References**: FR-008, FR-010, FR-020; NFR-005; SC-001 and SC-008.

At the time of the review, the date filter did not define inclusive/exclusive boundaries, reporting time zone, trend bucket size, or the effect of date selection on the current-backlog card and SLA compliance. T002 and T003 have since defined the relevant ticket dates and historical ticket inclusion.

**Resolution (T004, approved 2026-12-03)**: Use UTC and inclusive calendar dates, implemented as a start-inclusive/end-exclusive timestamp interval; group ticket trends by UTC day. Filter created tickets by `created`, resolved tickets by latest `resolutiondate`, SLA measurements by ticket `created`, and Confluence events by activity date. Current backlog is independent of date selection and responds to priority.

### 8. Filter behavior across metrics

**References**: Source specification F5 and slicers; FR-009 and FR-010; User Stories 2 and 3.

Priority is a ticket attribute, so its effect on Confluence-only activity is unclear. The person filter appears only in the private people view, while the source specification lists person as a slicer. It is not stated whether a person/date filter applies to every metric on a page or only to the compatible data source.

**Clarify**: Specify filter scope per metric and page. For example, state whether priority filters affect ticket metrics only, whether a person's filter affects both ticket and Confluence metrics, and whether the team view intentionally has no person filter.

**Resolution (T004, approved 2026-12-03)**: Priority filters Jira metrics only. The restricted people view's person filter matches the assignee at latest resolution for ticket throughput and the author for Confluence activity; the team view has no person filter.

### 9. Confluence event definitions

**References**: Source specification F4, Confluence API section, and `confluence_activity.csv`; FR-004 and FR-009.

The specification names page-created, page-edited, and comment activity but does not define how events are counted. The source design derives edits from page version history, but the feature specification does not state whether every version is one edit, whether the initial version is excluded from edits, or how edited/deleted comments and replies are handled.

**Resolution (T005, approved 2026-12-03)**: Count version 1 as `page_created` and every later page version as `page_edited`, using that version's timestamp and author; deduplicate by page ID and version number. Count each available comment and reply once by original creation timestamp and author; edits create no event, and a previously collected event remains after deletion. Deduplicate by comment ID. Comments deleted before collection may be unavailable from the source.

### 10. Refresh schedule and atomicity

**References**: Constitution, Core Principle 5; FR-006, FR-007, and FR-016; NFR-002; User Story 4.

The daily schedule is retained from the source requirement, but the implementation now has a different architecture than the original Windows Task Scheduler plus export script. The spec does not define the schedule time/time zone, first backfill, missed or overlapping runs, manual refresh, retry limits, or whether Jira and Confluence updates succeed or roll back together. "Last known complete dataset" and "atomic" are not defined across the two sources.

**Resolution (T007, approved 2026-12-03)**: Use an operator-managed daily schedule at 02:00 UTC and allow an operator-triggered manual one-off refresh. Allow only one active refresh; skip and record overlapping triggers. A refresh is complete only when all required Jira/JSM and Confluence collections succeed, and publish the new dataset atomically only after complete success. On failure preserve the last complete dataset and record the failed attempt; if the first run fails, publish nothing and show data as unavailable. Allow up to three retries after the initial request for HTTP 429, network, and HTTP 5xx errors; respect `Retry-After` up to 300 seconds and fail the current refresh rather than retry early when the requested wait exceeds 300 seconds. Use exponential backoff for network/5xx errors and do not retry other 4xx responses.

### 11. Stale data and refresh failure presentation

**References**: FR-007 and FR-016; SC-007.

The interface must distinguish stale or unavailable data, but there is no freshness threshold, required last-success timestamp, definition of stale, or user-facing failure behavior. It is also unclear whether a complete Jira refresh with a failed Confluence refresh is shown as wholly stale, partially available, or unavailable.

**Resolution (T007, approved 2026-12-03)**: Show the last complete refresh timestamp and latest attempt status. Mark the data stale when the last complete refresh is more than 24 hours old. On a failed refresh, preserve the previous complete dataset and report the failed attempt; if no complete dataset exists, show the dashboard as unavailable. Record sanitized server-side failure logs; do not send proactive notifications in the first release. Operations owns alert routing and will document it in the runbook.

### 12. Data retention and deletion

**References**: Constitution, Core Principle 3; FR-006 and FR-014; Reporting Window entity.

A rolling 90-day collection/filter window does not say whether older rows are deleted from PostgreSQL or retained indefinitely. The spec also does not define retention for refresh metadata, account identifiers, or any backup/export.

**Clarify**: Define how long each stored data category is retained and how records outside the window are purged or archived. Confirm whether the 90-day limit applies to storage, dashboard queries, or both.

**Resolution (T008, approved 2026-12-03)**: Keep historical Jira/SLA/Confluence records only while required by the rolling 90-day window. Retain all in-scope open tickets regardless of age only while they remain open and in scope; after closure or leaving scope, retain them only if still eligible for the historical window. Purge expired reporting rows and roster history no longer needed by retained events. Retain refresh-attempt metadata for 90 days. Backups expire no later than their contained records.

### 13. Roster and unmapped identities

**References**: Source specification F7 and `team.csv`; FR-001 and FR-005.

FR-005 prevents silent attribution but does not say whether an unmapped user's activity is excluded, shown in an "unknown" group, treated as a refresh error, or exposed for roster maintenance. The spec also does not define what happens when the roster changes, an account is renamed/deactivated, or a team member leaves. It is unclear whether the team size of 10 is fixed or descriptive.

**Resolution (T005, approved 2026-12-03)**: Use the effective-dated roster entry active on the event date for both display-name mapping and membership. Roster intervals are start-inclusive and end-exclusive, so adjacent intervals may meet at a boundary date without overlapping. Preserve historical events for members who later leave. Exclude events without an eligible roster match from per-person and team totals; report only an aggregate count in restricted refresh diagnostics, without account IDs or silent reassignment.

**Resolution (T008, approved 2026-12-03)**: The effective-dated roster is authoritative and roster-driven; 10 is the current planning size, not a hard limit.

### 14. Configuration ownership and validation

**References**: Source specification Configuration section; FR-001; Edge Cases.

The feature introduces an "operator" and configurable URLs, JQL, spaces, roster, and window but defines neither who the operator is nor how configuration is changed. Invalid JQL and roster entries are listed as edge cases without required validation or feedback behavior.

**Clarify**: Decide whether configuration is edited in a protected interface or by deployment-time files/environment settings; specify who can change it, how changes are validated, and what happens when validation fails. Keep secrets separate from non-secret configuration.

**Resolution (T008, approved 2026-12-03)**: An operator maintains deployment-managed non-secret configuration in `config/config.yaml`. The API validates it at startup and fails closed with a field-specific actionable error. There is no in-app configuration editor; credentials remain in server-side environment variables.

### 15. Justification for storing ticket summaries

**References**: Constitution, Core Principles 2-3; FR-002 and FR-014.

FR-002 stores a short ticket summary, but no user story, displayed metric, or acceptance scenario uses it. Summaries can contain personal or sensitive information. Retaining them without a defined need conflicts with the constitution's data-minimization principle.

**Clarify**: Remove `summary` from the persisted dataset unless a specific approved user journey requires it; if retained, define its use, exposure, and retention.

**Resolution (T008, approved 2026-12-03)**: Do not persist ticket summaries unless a future approved user story requires them. FR-002 and the Ticket entity now exclude summaries.

### 16. Scope exclusions from Module 08

**References**: Source specification, Out of scope (first version); Summary and Scope; FR-008 and FR-009.

The new spec says to preserve Module 08 metric scope but does not restate its explicit exclusions: ticket-to-knowledge linking, documentation freshness checks, backlog ageing, reopened-ticket metrics, and time-to-first-response/resolution statistics beyond SLA data. The absence of these exclusions could allow scope to grow during implementation.

**Clarify**: Carry these exclusions into the feature scope, or explicitly approve any that should now be included.

**Resolution (T008, approved 2026-12-03)**: Exclude ticket-to-knowledge linking, documentation freshness checks, backlog-ageing metrics, separate reopened-ticket analytics, and response/resolution duration statistics outside the approved SLA measures. Reopened-ticket state handling remains required under T002. Proactive refresh-failure notifications are also excluded from the first release under T007.

## P2 - Specify in the Plan or Supporting Requirements

### 17. Integration capacity and source permissions

**References**: Constitution, Core Principle 4; FR-003, FR-004, and FR-007; source specification Risks.

The source specification calls out one SLA request per ticket and Confluence version-history requests as potential API-cost and latency risks. The feature spec does not define supported data volume, refresh completion expectations, caching behavior, or required Atlassian permissions.

**Deferred to T021**: Verify least-privilege Jira/JSM and Confluence permissions, API behavior, request-volume assumptions, cache/invalidation strategy if used, and measured refresh duration for the expected team/project size before source-client implementation. Do not invent a performance target without stakeholder input.

### 18. User experience and quality targets

**References**: User Stories 1-4; Success Criteria; NFR-001-NFR-005.

There are no measurable targets for page load, refresh completion, supported browsers/devices, accessibility, or availability. The current success criteria focus on fixture correctness and do not establish these operational qualities.

**Deferred to T033**: Agree supported browsers/devices and measurable accessibility, performance, and availability targets before final acceptance. Do not invent targets without stakeholder input.

### 19. Architecture migration confirmation

**References**: Summary and Scope; Assumptions; Constitution, Core Principle 6.

The specification assumes PostgreSQL and the React dashboard replace the CSV/Power BI outputs, and excludes continued CSV/Power BI support. This is consistent with the new technology baseline but is a material product-delivery change from Module 08.

**Confirm**: The product owner accepts the web dashboard as the primary output and does not require CSV exports or continued Power BI compatibility.

**Resolution (T008, approved 2026-12-03)**: React/PostgreSQL replaces Power BI/generated CSVs for the first release; CSV export and continued Power BI support are excluded. Retire or repurpose legacy CSV placeholders only after the web replacement is accepted.

## Suggested Resolution Order

1. Confirm application roles, authentication, and what "shareable" means (T001 approved).
2. Approve metric formulas and attribution rules (T002 approved).
3. Define historical ticket selection, current-backlog scope, and the 90-day window (T003 approved).
4. Define date/filter behavior (T004 approved).
5. Resolve Confluence event counting and roster behavior (T005 approved), team-view privacy (T006 approved), refresh behavior (T007 approved), and configuration, retention, and migration scope (T008 approved).
6. Verify source permissions/API behavior before client implementation (T021) and agree quality targets before final acceptance (T033).
