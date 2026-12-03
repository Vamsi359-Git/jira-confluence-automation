# Feature Specification: Jira/Confluence Contributor Analytics Dashboard

**Feature Branch**: Not assigned (project-level specification)

**Created**: 2026-12-03

**Status**: Draft - clarification required

**Input**: Adapt the Module 08 Contributor Analytics Dashboard specification into a web application using the project's React 18, Vite, Node.js, Express, and PostgreSQL 15 via Docker baseline.

**Source Specification**: [Module 08 project specification](../work/module03-task/project_spec.md)

**Constitution**: [Project constitution](./constitution.md)

## Summary and Scope

The application helps a Delivery Manager monitor delivery and SLA outcomes for a 10-person Managed Service team, with Jira Service Management Cloud data shown alongside Confluence contribution activity for context.

The application provides a delivery overview, an access-restricted per-person view, and a shareable team-level view. It collects a rolling 90-day window of required data, refreshes daily, and supports filtering by date range, person where authorized, and ticket priority.

This specification adopts the web-application direction in the project constitution. It assumes the React dashboard replaces Power BI as the primary user interface and PostgreSQL replaces generated CSV files as the application's reporting data store. This is an intentional change from the Module 08 source architecture; preserve its metric definitions, privacy constraints, and data-minimization requirements unless a reviewed requirement changes them.

## User Scenarios & Testing

### User Story 1 - Review delivery and SLA overview (Priority: P1)

As the Delivery Manager, I want a single overview of SLA compliance, ticket flow, and current backlog so I can monitor delivery health for the configured team and date range.

**Why this priority**: The overview provides the primary operational value of the dashboard.

**Independent Test**: Load a sanitized fixture with tickets and SLA outcomes across multiple dates and priorities, then verify the overview values and date filtering.

**Acceptance Scenarios**:

1. **Given** a successful refresh with tickets and SLA data, **When** an authorized Delivery Manager opens the overview, **Then** the page shows SLA compliance, created-versus-resolved volume over time, and the current open-ticket count.
2. **Given** a selected date range within the available reporting window, **When** the Delivery Manager applies it, **Then** the time-based ticket and SLA results reflect that range.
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
2. **Given** the team view, **When** data is returned to the browser, **Then** it contains no per-person metrics or Atlassian account identifiers.
3. **Given** the team view, **When** an authenticated organization user filters by date range or ticket priority, **Then** the displayed aggregates reflect those filters without exposing individual records.

### User Story 4 - Keep dashboard data current (Priority: P1)

As the Delivery Manager, I want source data refreshed daily and safely repeatable so the dashboard reflects a current rolling reporting window without duplicate or partially replaced data.

**Why this priority**: Dashboard metrics are only useful when their source data is complete, current, and consistent.

**Independent Test**: Run refresh twice against identical paginated fixtures, including a simulated rate limit; verify the data remains complete and unique after both runs.

**Acceptance Scenarios**:

1. **Given** valid source configuration and credentials, **When** the scheduled refresh runs, **Then** it collects the configured Jira/JSM and Confluence data for the rolling 90-day window.
2. **Given** the same source data is refreshed more than once, **When** each refresh completes, **Then** repeated records are not duplicated.
3. **Given** a source fails before a refresh is complete, **When** the refresh ends, **Then** the application does not present the incomplete refresh as a complete current dataset.

### Edge Cases

- Atlassian credentials are absent, invalid, expired, or lack access to a configured project or Confluence space.
- Jira or Confluence returns many pages, a rate limit, an empty page, or a malformed response.
- A source is unavailable during refresh, or only one of the source systems completes successfully.
- A ticket has no assignee, no resolution date, an unknown priority, or a status whose open/resolved meaning is not configured.
- An SLA is ongoing, missing, duplicated, or reports an outcome that cannot be classified.
- A Confluence page has no qualifying version in the reporting window, or an activity author is not present in the team roster.
- A team roster entry or configured JQL filter is invalid.
- The reporting window contains no matching records, or dates cross a time-zone boundary.
- A stakeholder attempts to access individual data through the team view or by calling a backend endpoint directly.

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow an operator to configure Jira and Confluence base URLs, the JQL filter, included Confluence spaces, the reporting window, and the team roster without placing secrets in that configuration.
- **FR-002**: System MUST retrieve Jira tickets matching the configured filter and reporting window and retain only the required fields: issue key, short summary, priority, status, assignee account ID, created date, resolved date, and resolved state.
- **FR-003**: System MUST retrieve JSM SLA measurements for relevant requests and retain the issue key, SLA name, goal duration, elapsed duration, breached state, and ongoing state.
- **FR-004**: System MUST retrieve Confluence page creation, page edit, and comment activity for the configured spaces and reporting window, attributing each event to its person and retaining only activity date, person ID, activity type, page ID, and space key.
- **FR-005**: System MUST use the configured team roster to map Atlassian account IDs to display names. An unmapped account MUST NOT be silently attributed to another person.
- **FR-006**: System MUST refresh data daily for a rolling 90-day window. Repeating a refresh with unchanged source data MUST NOT create duplicates or inconsistent relationships.
- **FR-007**: System MUST handle API pagination and HTTP 429 responses, respect `Retry-After`, and use bounded retries. A refresh MUST report failures that could make the resulting data incomplete.
- **FR-008**: System MUST display SLA compliance, created-versus-resolved ticket volume over time, and current open-ticket count on the delivery overview.
- **FR-009**: System MUST display ticket resolutions per person and Confluence page-created, page-edited, and comment activity per person only in the restricted people view.
- **FR-010**: System MUST provide date-range and priority filters. The restricted people view MUST additionally provide a person filter. Filters MUST operate within the available 90-day data window.
- **FR-011**: System MUST authenticate application users through organization SSO using OIDC or SAML, separately from the backend's Atlassian API authentication. The private people view and its underlying data MUST be accessible only to users authorized for the Delivery Manager role. Role authorization MUST use trusted organization identity or group information mapped by server-side configuration; the application MUST NOT trust role information supplied by browser requests.
- **FR-012**: System MUST provide a shareable team view containing team-level aggregates only. The view MUST be accessible to authenticated organization users. A shared URL MUST NOT bypass SSO authentication or the team-view access rules.
- **FR-013**: System MUST label activity and throughput figures as context and MUST NOT present them as performance rankings or scores.
- **FR-014**: System MUST NOT collect or persist Jira ticket descriptions, Confluence page bodies, or unrelated source-response fields.
- **FR-015**: System MUST read Atlassian credentials from server-side environment variables and MUST NOT expose them to the browser, store them in application configuration, or write them to logs.
- **FR-016**: System MUST preserve the last known complete dataset when a refresh fails, rather than replacing it with a partial dataset. The interface MUST distinguish unavailable or stale data from a successful current refresh.
- **FR-017**: System MUST calculate SLA compliance from the configured SLA measurements. The included SLA types, denominator, and treatment of ongoing or missing measurements are **[NEEDS CLARIFICATION: calculation rules not specified]**.
- **FR-018**: System MUST calculate current backlog from the source ticket state. The rules for mapping Jira statuses/resolution fields to open versus resolved are **[NEEDS CLARIFICATION: status mapping not specified]**.
- **FR-019**: System MUST attribute resolved-ticket throughput to a person. Whether attribution is based on assignee, resolver, or another source field is **[NEEDS CLARIFICATION: attribution rule not specified]**.
- **FR-020**: System MUST use a consistent reporting time zone for date filters and activity dates. The required time zone is **[NEEDS CLARIFICATION: not specified]**.

### Non-Functional Requirements and Constraints

- **NFR-001**: The approved technology baseline is React 18 with Vite, Node.js with Express, and PostgreSQL 15 run via Docker, as defined in the project constitution. Detailed technical design belongs in the implementation plan.
- **NFR-002**: Related records MUST remain referentially consistent, and refresh writes MUST be atomic from the perspective of dashboard readers.
- **NFR-003**: Data collection and persistence MUST follow least privilege and data-minimization principles.
- **NFR-004**: Routine tests MUST use synthetic or sanitized fixtures and MUST NOT require production Atlassian credentials or production data.
- **NFR-005**: The dashboard MUST support viewing the rolling 90-day dataset and selecting at least a 30-day date range within it.

### Key Entities

- **Ticket**: A Jira issue in scope, identified by issue key and containing only the approved summary, priority, status, assignee, created/resolved dates, and resolved state.
- **SLA Measurement**: A named SLA goal and its elapsed duration, breach state, and ongoing state for a ticket.
- **Confluence Activity**: A page creation, page edit, or comment event attributed to a person, date, page, and space.
- **Team Member**: A roster entry mapping an Atlassian account ID to a display name.
- **Reporting Window**: The rolling 90-day interval used to scope source collection and dashboard filtering.

## Success Criteria

### Measurable Outcomes

- **SC-001**: For a known fixture dataset, all displayed ticket and Confluence counts match the expected source events after pagination and filtering.
- **SC-002**: For a known SLA fixture and an agreed calculation rule, the displayed compliance percentage matches the expected result, including defined handling of ongoing and missing SLA records.
- **SC-003**: Repeating a successful refresh with identical fixture data leaves record counts and relationships unchanged and creates no duplicate business records.
- **SC-004**: A simulated HTTP 429 response is retried according to `Retry-After`, and all available fixture pages are collected without silent omissions.
- **SC-005**: Automated authorization tests show that unauthorized users receive no individual-level records, while the team view contains only approved aggregate data.
- **SC-006**: Stored reporting records contain none of the ticket-description or page-body fixture values.
- **SC-007**: A failed or partial refresh does not replace the last complete dataset and is not presented as a successful current refresh.
- **SC-008**: Each configured date and priority filter produces results matching the corresponding filtered fixture subset; the person filter is available only in the restricted people view.

## Approved Decisions

### T001 - Application authentication and audience (approved 2026-12-03)

- Application users authenticate through organization SSO using OIDC or SAML.
- Only users authorized for the Delivery Manager role may access the private people view and its underlying data. The role is derived from trusted organization identity or group information mapped by server-side configuration.
- Authenticated organization users may access the team aggregate view.
- The team view may be shared by URL, but sharing does not bypass authentication or access rules.

## Assumptions

- The team consists of 10 people. Only users authorized for the Delivery Manager role may access individual-level views.
- Jira/JSM and Confluence are Atlassian Cloud services using the account email and API token provided through environment variables.
- Jira filter, Confluence spaces, team roster, and service URLs are supplied as non-secret configuration.
- The data window remains rolling 90 days; dashboard date filters can select a 30-day range within that window.
- The React application replaces Power BI as the primary dashboard, and PostgreSQL replaces the generated CSV files as the application's reporting store. CSV delivery or continued Power BI support is out of scope unless explicitly added.
- The application preserves Module 08 metric scope and privacy requirements; any changed metric definition requires clarification and approval.
- The project constitution's technology baseline is binding; implementation and deployment details will be specified in the plan.

## Open Clarifications

Resolve the following before finalizing the plan:

1. Which SLA types contribute to compliance, what is the denominator, and how are ongoing or missing SLA measurements treated?
2. Is resolved-ticket throughput attributed to the assignee at resolution, the resolving user, or another field?
3. Which Jira fields/statuses determine whether a ticket is open or resolved?
4. Which time zone governs reporting dates and daily refresh boundaries?
