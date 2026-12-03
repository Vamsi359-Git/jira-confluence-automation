# Specification Review: Gaps and Clarifications

**Reviewed**: 2026-12-03

**Status**: Historical review. Finding 1 (application authorization and shareability) was resolved and recorded in the [feature specification](./specification.md); the remaining findings are open.

**Documents reviewed**: [Project constitution](./constitution.md), [feature specification](./specification.md), and the referenced [Module 08 source specification](../work/module03-task/project_spec.md) for traceability.

## Assessment

The feature specification captures the core dashboard, privacy intent, stack, and refresh requirements. It is not ready for implementation planning until the access model, metric definitions, ticket-scope rules, and 90-day window behavior are resolved. Several acceptance scenarios depend on rules that are currently marked for clarification, so they cannot yet produce unambiguous expected results.

## P0 - Resolve Before Implementation

### 1. Application authorization and shareability

**References**: Constitution, Core Principle 2; FR-011 and FR-012; User Stories 2 and 3.

The Atlassian API token authenticates the backend to Atlassian; it does not define who can sign in to this application. The specification leaves the dashboard authentication method, Delivery Manager identity source, team-view audience, and team-view authentication open. "Shareable" could mean a team-authenticated page, a public page, or a separately distributed report.

**Resolution (T001, approved 2026-12-03)**: Application users authenticate through organization SSO using OIDC or SAML. Only users with the Delivery Manager role may access the private people view; authenticated organization users may access the team aggregate view. A shareable URL does not bypass authentication or access rules. The role is mapped from trusted organization identity or group information through server-side configuration.

### 2. SLA compliance calculation

**References**: Source specification F1; FR-003, FR-008, and FR-017; SC-002.

The source defines compliance broadly as the share of tickets meeting their SLA targets, but a ticket can have multiple SLA goals. The denominator, included SLA types, handling of ongoing or missing goals, and meaning of "ticket meets its targets" are not defined. SC-002 also depends on an "agreed calculation rule" that is not present yet.

**Clarify**: Specify included SLA names, whether compliance is counted per ticket or per SLA goal, how multiple goals combine, which time/date determines inclusion, and how ongoing, missing, duplicated, or incomplete SLA records are treated.

### 3. Ticket-resolution attribution and event counting

**References**: Source specification F2-F3 and `tickets.csv`; FR-002, FR-008, and FR-019.

The source data model includes the current assignee, while the feature calls for tickets resolved per person. The current assignee is not necessarily the person who resolved the ticket. The specification also does not say whether a reopened and later re-resolved ticket counts once or once per resolution, or whether created/resolved series use the ticket's current date fields or historical events.

**Clarify**:
- Attribute a resolution to the resolver, assignee at resolution, current assignee, or another field.
- Define whether counts represent unique tickets or resolution events.
- Define which source date is used for created and resolved counts, and how reopened tickets are treated.

### 4. Ticket scope, rolling window, and current backlog

**References**: Source specification N1 and suggested JQL (`updated >= -90d`); FR-002, FR-006, and FR-018; User Story 1.

FR-002 scopes retrieved tickets to a reporting window, while the overview requires a current open-ticket count. If ticket retrieval is limited to issues updated in the last 90 days, an older open ticket that has not changed in that period may be omitted from the current backlog. "Matching the configured filter and reporting window" also does not define whether the window is based on `updated`, `created`, `resolved`, or activity dates.

**Clarify**: Define the Jira issue-selection rule for each metric. In particular, decide whether current backlog requires retrieving all currently open issues in the configured JQL scope, separately from the 90-day history used for trends.

### 5. Fixed versus configurable reporting window

**References**: Constitution, Core Principle 3; FR-001 and FR-006; NFR-005; Assumptions.

The constitution says to keep the window at 90 days unless a reviewed specification changes it. FR-001 makes the reporting window operator-configurable, but FR-006 and the assumptions state that it is fixed at 90 days. These requirements conflict.

**Clarify**: Either make the 90-day window fixed for this feature, or explicitly approve a configurable override and define its allowed values and effect on retention and dashboard filters.

### 6. Privacy of team aggregates

**References**: Constitution, Core Principle 2; FR-012; User Story 3.

Removing names and Atlassian IDs does not guarantee that an aggregate is anonymous. A small team, narrow date range, priority filter, or very low count may allow a stakeholder to infer one person's activity. The current requirement prohibits individual records but does not define aggregation thresholds or suppression.

**Clarify**: Decide whether small-cell suppression, minimum group sizes, filter restrictions, or another control is required before team data is considered safely shareable. Define what the team view may display and return through its data interface.

## P1 - Resolve for Testable Requirements

### 7. Date, time-zone, and chart semantics

**References**: FR-008, FR-010, FR-020; NFR-005; SC-001 and SC-008.

The date filter does not define inclusive/exclusive boundaries, the reporting time zone, or whether a 30-day range is a required selectable interval, a minimum range, or the only supported short range. The ticket trend also has no bucket size (day, week, or month) or explicit date field per series. The current-backlog card may not be historical at all.

**Clarify**: Define date boundaries and time zone; define the created and resolved date fields and chart granularity; confirm which metrics respond to date filtering and whether current backlog remains a current-state value regardless of the selected range.

### 8. Filter behavior across metrics

**References**: Source specification F5 and slicers; FR-009 and FR-010; User Stories 2 and 3.

Priority is a ticket attribute, so its effect on Confluence-only activity is unclear. The person filter appears only in the private people view, while the source specification lists person as a slicer. It is not stated whether a person/date filter applies to every metric on a page or only to the compatible data source.

**Clarify**: Specify filter scope per metric and page. For example, state whether priority filters affect ticket metrics only, whether a person's filter affects both ticket and Confluence metrics, and whether the team view intentionally has no person filter.

### 9. Confluence event definitions

**References**: Source specification F4, Confluence API section, and `confluence_activity.csv`; FR-004 and FR-009.

The specification names page-created, page-edited, and comment activity but does not define how events are counted. The source design derives edits from page version history, but the feature specification does not state whether every version is one edit, whether the initial version is excluded from edits, or how edited/deleted comments and replies are handled.

**Clarify**: Define the exact event for each activity type, its timestamp and author, treatment of initial page versions, comments/replies/edits/deletions, duplicate events, and activity by people outside the roster.

### 10. Refresh schedule and atomicity

**References**: Constitution, Core Principle 5; FR-006, FR-007, and FR-016; NFR-002; User Story 4.

The daily schedule is retained from the source requirement, but the implementation now has a different architecture than the original Windows Task Scheduler plus export script. The spec does not define the schedule time/time zone, first backfill, missed or overlapping runs, manual refresh, retry limits, or whether Jira and Confluence updates succeed or roll back together. "Last known complete dataset" and "atomic" are not defined across the two sources.

**Clarify**: Define the refresh trigger and ownership, time zone, overlap behavior, first-run behavior, retry limits, and whether a snapshot is complete only when both Jira/JSM and Confluence finish successfully.

### 11. Stale data and refresh failure presentation

**References**: FR-007 and FR-016; SC-007.

The interface must distinguish stale or unavailable data, but there is no freshness threshold, required last-success timestamp, definition of stale, or user-facing failure behavior. It is also unclear whether a complete Jira refresh with a failed Confluence refresh is shown as wholly stale, partially available, or unavailable.

**Clarify**: Define freshness expectations, what status and timestamp users see, how partial-source failures are presented, and who receives actionable failure details. Keep technical logging details in the plan while specifying user-visible behavior here.

### 12. Data retention and deletion

**References**: Constitution, Core Principle 3; FR-006 and FR-014; Reporting Window entity.

A rolling 90-day collection/filter window does not say whether older rows are deleted from PostgreSQL or retained indefinitely. The spec also does not define retention for refresh metadata, account identifiers, or any backup/export.

**Clarify**: Define how long each stored data category is retained and how records outside the window are purged or archived. Confirm whether the 90-day limit applies to storage, dashboard queries, or both.

### 13. Roster and unmapped identities

**References**: Source specification F7 and `team.csv`; FR-001 and FR-005.

FR-005 prevents silent attribution but does not say whether an unmapped user's activity is excluded, shown in an "unknown" group, treated as a refresh error, or exposed for roster maintenance. The spec also does not define what happens when the roster changes, an account is renamed/deactivated, or a team member leaves. It is unclear whether the team size of 10 is fixed or descriptive.

**Clarify**: Define unknown-user handling, roster lifecycle, and whether roster changes alter historical attribution. Confirm whether team membership is fixed at 10 or configurable.

### 14. Configuration ownership and validation

**References**: Source specification Configuration section; FR-001; Edge Cases.

The feature introduces an "operator" and configurable URLs, JQL, spaces, roster, and window but defines neither who the operator is nor how configuration is changed. Invalid JQL and roster entries are listed as edge cases without required validation or feedback behavior.

**Clarify**: Decide whether configuration is edited in a protected interface or by deployment-time files/environment settings; specify who can change it, how changes are validated, and what happens when validation fails. Keep secrets separate from non-secret configuration.

### 15. Justification for storing ticket summaries

**References**: Constitution, Core Principles 2-3; FR-002 and FR-014.

FR-002 stores a short ticket summary, but no user story, displayed metric, or acceptance scenario uses it. Summaries can contain personal or sensitive information. Retaining them without a defined need conflicts with the constitution's data-minimization principle.

**Clarify**: Remove `summary` from the persisted dataset unless a specific approved user journey requires it; if retained, define its use, exposure, and retention.

### 16. Scope exclusions from Module 08

**References**: Source specification, Out of scope (first version); Summary and Scope; FR-008 and FR-009.

The new spec says to preserve Module 08 metric scope but does not restate its explicit exclusions: ticket-to-knowledge linking, documentation freshness checks, backlog ageing, reopened-ticket metrics, and time-to-first-response/resolution statistics beyond SLA data. The absence of these exclusions could allow scope to grow during implementation.

**Clarify**: Carry these exclusions into the feature scope, or explicitly approve any that should now be included.

## P2 - Specify in the Plan or Supporting Requirements

### 17. Integration capacity and source permissions

**References**: Constitution, Core Principle 4; FR-003, FR-004, and FR-007; source specification Risks.

The source specification calls out one SLA request per ticket and Confluence version-history requests as potential API-cost and latency risks. The feature spec does not define supported data volume, refresh completion expectations, caching behavior, or required Atlassian permissions.

**Clarify in the plan**: Document least-privilege Jira/JSM and Confluence scopes, request-volume assumptions, cache/invalidation strategy if used, and measured refresh duration for the expected team/project size. Do not invent a performance target without stakeholder input.

### 18. User experience and quality targets

**References**: User Stories 1-4; Success Criteria; NFR-001-NFR-005.

There are no measurable targets for page load, refresh completion, supported browsers/devices, accessibility, or availability. The current success criteria focus on fixture correctness and do not establish these operational qualities.

**Clarify with stakeholders**: Decide whether these are in scope for the first release and set targets where required. Technical deployment details and implementation choices belong in the plan.

### 19. Architecture migration confirmation

**References**: Summary and Scope; Assumptions; Constitution, Core Principle 6.

The specification assumes PostgreSQL and the React dashboard replace the CSV/Power BI outputs, and excludes continued CSV/Power BI support. This is consistent with the new technology baseline but is a material product-delivery change from Module 08.

**Confirm**: The product owner accepts the web dashboard as the primary output and does not require CSV exports or continued Power BI compatibility.

## Suggested Resolution Order

1. Confirm application roles, authentication, and what "shareable" means.
2. Approve metric formulas and attribution rules.
3. Define ticket selection separately for historical trends and current backlog.
4. Resolve the 90-day fixed/configurable conflict and data-retention policy.
5. Define date/filter behavior and Confluence event counting.
6. Confirm the architecture migration and out-of-scope items.
7. Finalize refresh operations, stale-data behavior, and remaining measurable quality targets.
