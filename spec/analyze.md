# Task Analysis: Jira/Confluence Contributor Analytics Dashboard

**Reviewed**: 2026-12-03

**Documents**: [Constitution](./constitution.md), [feature specification](./specification.md), [implementation plan](./plan.md), [task breakdown](./tasks.md), and [clarification review](./clarify.md).

**Scope**: Complexity, risks, direct dependencies for all 34 tasks, plus cross-document gaps and inconsistencies. This is an analysis; it does not change the source documents.

## Assessment Scale

- **Complexity** estimates implementation/decision effort: Low (isolated), Medium (multiple components or stakeholder coordination), High (cross-system, security-sensitive, data-critical, or semantics-heavy).
- **Risk** estimates the chance and impact of delay, incorrect behavior, data loss, or privacy exposure if the task is incomplete.
- Dependency ranges such as `T021-T023` are inclusive.

## Task-by-Task Analysis

| ID | Task | Complexity | Risk | Direct dependencies |
|---|---|---:|---|---|
| T001 | Confirm application authentication and audience | Medium | **High** - an incorrect access model can expose individual data or make the product unusable | None |
| T002 | Approve ticket and SLA metric definitions | High | **High** - incorrect implementation of the approved formulas can skew compliance and per-person attribution | None |
| T003 | Resolve Jira scope and reporting-window behavior | High | **High** - failing to separate the 90-day history from the all-age backlog can omit old open tickets or miss tickets resolved during the window | None |
| T004 | Approve date and filter semantics | Medium | **High** - incorrect implementation of the approved UTC boundaries or filter matrix can make dashboard totals disagree | None |
| T005 | Define Confluence events and roster attribution | High | **High** - incorrect page/comment event logic or effective-dated roster mapping can miscount or reattribute history | None |
| T006 | Approve team-view privacy controls | High | **High** - omitted or incorrect API-side suppression can expose low-cell values; repeated overlapping queries remain an inference risk | None |
| T007 | Define refresh, freshness, and failure behavior | High | **High** - unclear completeness rules can publish partial or stale data as current | None |
| T008 | Confirm configuration, retention, and migration scope | Medium | **High** - retention or CSV/Power BI decisions affect schema, privacy, and project scope | None |
| T009 | Update and approve the feature specification | Medium | **High** - implementation can encode unresolved assumptions if the spec is not authoritative | T001-T008 |
| T010 | Create backend and shared package manifests and scripts | Medium | **Medium** - workspace/dependency choices can complicate builds and CI | None |
| T011 | Add Dockerized PostgreSQL 15 for local development | Medium | **Medium** - configuration or volume mistakes can impair repeatable local development | T010 |
| T012 | Establish migrations and the approved initial schema | High | **High** - incorrect keys, retention, or relations cause data duplication and costly migrations | T009, T011 |
| T013 | Complete the Express API skeleton | Low | **Low** - limited to service startup and common middleware | T010 |
| T014 | Add server configuration and secret safeguards | Medium | **High** - secret leakage or unsafe defaults would breach the constitution | T010 |
| T015 | Verify backend foundation checks | Medium | **Medium** - weak baseline checks can allow regressions into later slices | T011-T014 |
| T016 | Configure the React 18/Vite frontend package | Medium | **Medium** - package/build configuration can diverge from the shared workspace | T010 |
| T017 | Add application shell and required routes | Low | **Medium** - route placeholders may be mistaken for actual access control | T016 |
| T018 | Establish the frontend API-client boundary | Medium | **High** - contract drift or direct source calls can leak credentials/data | T013, T016 |
| T019 | Add shared UI state and filter placeholders | Low | **Medium** - placeholder states can be mistaken for finished stale/error behavior | T017 |
| T020 | Verify frontend foundation checks | Medium | **Medium** - route-only tests may not verify actual API-boundary behavior | T016-T019 |
| T021 | Implement resilient Atlassian HTTP client primitives | High | **High** - pagination, retry, or validation errors can silently omit data or overload APIs | T009, T013-T015 |
| T022 | Implement refresh orchestration and safe publication | High | **High** - cross-source atomicity, overlapping runs, and recovery are data-critical | T007, T012, T021 |
| T023 | Implement Jira ticket retrieval and persistence | High | **High** - JQL/window rules and backlog selection directly affect reported counts | T002, T003, T012, T021, T022 |
| T024 | Implement ticket metrics, API responses, and overview UI | High | **High** - date/filter semantics and metric attribution can produce misleading results | T002-T004, T018, T019, T023 |
| T025 | Implement JSM SLA retrieval and persistence | High | **High** - per-ticket API volume, incomplete goals, and duplicate SLA records can affect correctness | T002, T021-T023 |
| T026 | Implement the SLA metric and overview card | High | **High** - denominator and ongoing/missing-goal treatment determine the headline KPI | T002, T004, T024, T025 |
| T027 | Implement Confluence event retrieval and persistence | High | **High** - version history/comments and author attribution are API- and identity-sensitive | T005, T012, T021, T022 |
| T028 | Implement server-side authorization and per-person metrics | High | **High** - a backend authorization flaw exposes sensitive individual-level data | T001, T005, T023, T024, T027 |
| T029 | Complete private people view UI | Medium | **High** - the UI could reveal data or imply access restrictions not enforced by the API | T018, T019, T028 |
| T030 | Implement the privacy-safe team aggregate API and UI | High | **High** - aggregation and filter combinations can disclose individual activity | T001, T006, T024, T026-T029 |
| T031 | Run full-stack integration tests | High | **High** - mocked components may hide integration failures across providers, database, and UI | T021-T030 |
| T032 | Verify security and privacy boundaries end to end | High | **High** - missed authorization or data-leak paths can cause material privacy harm | T028, T030, T031 |
| T033 | Run end-to-end acceptance and usability checks | High | **Medium** - acceptance may be blocked by undefined quality targets or unstable test environments | T024, T026, T029-T032 |
| T034 | Complete operations documentation and release review | Medium | **Medium** - incomplete operational steps can cause unsafe refreshes or poor incident recovery | T031-T033 |

## Recommended Execution Order

Prioritize by value and risk without bypassing prerequisites. "High gain" here means a task unblocks several later tasks, reduces expensive rework, or materially reduces privacy/data risk.

### Start two tracks immediately

1. **Decision track: T007-T008, then T009.** T001-T006 have been approved; resolve the remaining refresh, configuration, retention, and migration decisions. Approve the consolidated specification in T009 only after T007-T008 are recorded.
2. **Foundation track: T010, followed by T013, T011, and T014.** T010 is a medium-risk, high-gain workspace enabler. After it, prioritize T013 as the low-risk, high-gain API-skeleton quick win. T011 enables local database work; T014 is higher risk but high value and must be completed before source integrations. Complete T012 after T009 and T011, then T015 after all Phase 1 backend prerequisites.

The decision track should proceed while setup work is underway; it should not be postponed until after scaffolding. Conversely, do not implement domain rules before T009 approves them.

### Continue in dependency order

3. **Frontend shell**: complete Phase 1 through T015, then T016-T020 in dependency order. This follows the plan's stated Phase 1-before-Phase 2 sequence.
4. **Resolve missing design artifacts before feature code**: add/identify the data model and stable-key design before finalizing T012; verify Atlassian API behavior/permissions before T021; define API contracts as part of T018 before feature API work; make the non-secret configuration schema an explicit output of T014 before T021. Add explicit retention enforcement before considering refresh persistence complete.
5. **Sequential feature slices**: T021 -> T022 -> T023 -> T024 -> T025 -> T026 -> T027 -> T028 -> T029 -> T030. Keep this order so each slice is accepted before the next, as the plan requires.
6. **Integrated verification**: T031 -> T032 -> T033 -> T034 after the feature slices.

### Dependency corrections needed in `tasks.md`

- Make T016 depend on T015 (or explicitly revise the plan to allow Phase 2 setup before Phase 1 completes).
- Make T025 depend on T024 and T027 depend on T026 to enforce the stated one-feature-at-a-time sequence.
- Record any newly added design-artifact tasks as prerequisites for T012, T018, and T021 rather than leaving those outputs implicit.

## Cross-Document Gaps and Inconsistencies

### Blocking decisions remain open

The feature specification remains marked Draft. T001-T006 have approved the authentication/audience, ticket/SLA metric, ticket-scope, reporting-window, date/filter, Confluence-event, roster-attribution, and team-view privacy rules. T007-T008 remain open for refresh behavior, configuration, retention, and migration. T009 and dependent domain work must wait until those decisions are recorded.

### Reporting window and ticket scope (resolved by T003)

T003 fixes historical collection at a rolling 90 days, selects historical tickets by `created` or latest `resolutiondate`, and requires a separate all-age query for current open backlog. T023 must preserve that distinction. T008 still needs to decide retention and deletion for older open-ticket records.

### Task dependencies do not fully enforce the stated sequence

- The plan says Phase 1 completes before Phase 2, but T016 depends only on T010. It could start before T015 completes. Add a dependency on the Phase 1 completion task (or change the plan to allow parallel setup).
- The plan says Phase 3 features are implemented one at a time. T025 does not depend on T024, and T027 does not depend on T026, so the task graph allows SLA and Confluence work to start before the preceding feature slice is accepted. Add the missing sequential dependencies or revise the sequencing rule.
- T011 depends on T010 even though Dockerized PostgreSQL setup is not technically dependent on workspace manifests. This is not a blocker, but it is an avoidable dependency if parallel setup is desired.

### Missing implementation artifacts or explicit tasks

1. **Domain data model**: The specification lists entities, and T012 creates a schema, but there is no reviewed entity/relationship model documenting keys, history, and retention before migration work. Add a data-model artifact/task or explicitly make it an output of T009/T012.
2. **API contracts**: The plan requires shared request/response types, but there is no API contract/OpenAPI artifact defining overview, people, team, refresh-status, and error responses. T018 creates a client boundary but does not explicitly approve the contracts. Define the contracts before implementing T024-T030.
3. **Atlassian API research**: T021 assumes client behavior and scopes can be implemented from the current requirements. Add a bounded research/spike task to verify current Jira/JSM/Confluence API pagination, fields, permissions, comment/version semantics, and rate-limit behavior before client implementation.
4. **Configuration schema**: FR-001 requires configurable URLs, non-date JQL scope, spaces, and an effective-dated roster. T014 validates server configuration, but no task explicitly defines/implements the non-secret configuration schema or updates `config/config.example.yaml`, including validation feedback for invalid JQL, roster entries, and membership intervals.
5. **Retention enforcement**: T012 includes retention rules in schema acceptance, but no task explicitly implements and tests deletion/purging of expired reporting records and refresh metadata. Add this to T022 or create a separate retention task after T008.
6. **Legacy CSV components**: The plan says to confirm before removing or repurposing CSV placeholders, and T008 decides whether CSV/Power BI is retired. No task actually removes or repurposes `apps/api/src/exports/csv.writer.ts` and `apps/api/src/repositories/csv.repository.ts` after that decision.
7. **Quality-target decision**: T033 requires agreed accessibility, browser, and performance targets, but neither the specification nor T001-T009 assigns a task to approve those targets or explicitly declare them out of scope.

### Privacy and metric risks are represented and testable, with a residual inference risk

- T006 now specifies the allowed team aggregates and API-side suppression threshold: five unique Jira issues for ticket/SLA cells and five distinct contributing roster members for Confluence activity cells, applied after T004 filters. T030 and T032 must verify suppression without leaking values or threshold basis. The approved policy retains the T004 date/priority filters and does not add protection against inference from repeated overlapping queries; this remains a residual privacy risk.
- T002, T004, and T005 now define metric formulas, filter semantics, Confluence event counting, and roster attribution; T024, T026-T029 must verify those approved rules with fixtures and ensure issue-history and effective-dated roster data are available.
- Data minimization is generally carried through the plan and tasks, but FR-002 still includes ticket summaries without an approved use. T008 must remove or justify this field before T012/T023 establish persistence.

## Recommended Follow-Up

1. Resolve T007-T008 while continuing low-risk foundation work; approve T009 before domain-level implementation.
2. Add explicit tasks for the data model, API contracts, Atlassian API research, configuration schema, and retention enforcement.
3. Add a conditional task to remove or repurpose legacy CSV placeholders if T008 confirms the CSV/Power BI replacement.
4. Correct the Phase 1/2 and Phase 3 task dependencies so the graph matches the plan.
5. Approve measurable usability/performance targets or mark them out of scope before T033.
