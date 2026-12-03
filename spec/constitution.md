# Jira/Confluence Automation Constitution

- Version: 1.0.0
- Status: Draft for review
- Last updated: 2026-12-03

## Mission

Provide reliable, privacy-conscious reporting on Jira Service Management delivery and SLA outcomes, with Confluence contribution activity presented as context rather than a measure of individual performance.

## Core Principles

### 1. Requirements and traceability

- Every feature MUST trace to an approved requirement and have observable acceptance criteria.
- Specifications define user needs and behavior; plans define technical decisions; tasks derive from both.
- Do not add speculative scope. Changes to agreed behavior MUST be recorded in the relevant specification before implementation.

### 2. Privacy and responsible metrics

- Per-person views MUST be restricted to authorized users, including through server-side authorization checks.
- Shareable team views MUST contain team-level aggregates only.
- Activity and throughput counts MUST be described and presented as operational context, never as performance scores or rankings.
- Logs, errors, and telemetry MUST NOT expose credentials or unnecessary personal data.

### 3. Data minimization

- Collect and retain only fields needed for the approved dashboard and its calculations.
- Do not store Jira ticket descriptions, Confluence page bodies, or unrelated API response data.
- Keep the reporting window at 90 days unless a reviewed specification changes it.

### 4. Secure Atlassian integration

- Atlassian credentials MUST be supplied through server-side environment variables and MUST NOT be committed or placed in frontend code, configuration files, browser storage, or logs.
- The React application MUST call the backend; it MUST NOT call Jira, JSM, or Confluence directly.
- Validate external responses and user-supplied filters. Use HTTPS and the minimum permissions required for the integrations.

### 5. Reliable and idempotent data processing

- Jira and Confluence collection MUST handle pagination and HTTP 429 responses, respecting `Retry-After` and using bounded retries.
- A scheduled refresh MUST be repeatable without creating duplicate or inconsistent records. Persist related updates transactionally and maintain referential integrity.
- Failures that affect completeness or correctness MUST be surfaced; never silently drop records or report partial data as complete.

### 6. Consistent reporting semantics

- Preserve the approved definitions for SLA compliance, created and resolved tickets, open backlog, per-person resolutions, and Confluence page and comment activity.
- Filtering by date, person, and ticket priority MUST not change the underlying metric definitions.
- The Module 08 baseline describes a Python-to-CSV-to-Power BI flow. Replacing that flow with the React, Node.js, and PostgreSQL application MUST be documented in feature specifications, while preserving approved data and privacy requirements unless explicitly changed.

### 7. Maintainable architecture

- The approved baseline is React 18 with Vite, Node.js with Express, and PostgreSQL 15 run via Docker.
- Keep UI, API, integration clients, and persistence responsibilities separated. External service details belong behind backend integration boundaries.
- Database schema changes MUST be versioned and reviewable. Deviations from the baseline require a documented rationale in the relevant plan.

### 8. Verification and quality

- Test metric calculations, data transformations, API contracts, authorization boundaries, pagination, rate-limit handling, and refresh idempotency.
- Prefer automated tests with synthetic or sanitized fixtures; routine tests MUST NOT depend on live Atlassian credentials or production data.
- Validate migrations and relevant tests before considering a feature complete. A passing build alone does not establish requirements compliance.

## Spec-Driven Workflow

For each feature, define and clarify the specification, create a technical plan, derive ordered tasks, analyze cross-document consistency, implement, and verify the result against the approved requirements. Optional review checklists and clarification steps SHOULD be used whenever ambiguity or privacy impact is material. Implementation is complete only when the acceptance criteria are met and no material gaps remain.

## Amendment Policy

Amend this constitution when project principles or the technology baseline change. Record the change and its rationale, then update affected specifications and plans before implementation proceeds.
