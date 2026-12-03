# Task Analysis: Jira/Confluence Contributor Analytics Dashboard

**Reviewed**: 2026-12-03

**Documents**: [Constitution](./constitution.md), [feature specification](./specification.md), [implementation plan](./plan.md), [task breakdown](./tasks.md), and [clarification review](./clarify.md).

**Scope**: Complexity, risks, direct dependencies for all 34 tasks, plus cross-document gaps and inconsistencies. T008/T009 decisions are now recorded; implementation-artifact gaps are assigned to existing tasks below.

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
| T007 | Define refresh, freshness, and failure behavior | High | **High** - incorrect overlap, retry, or publication handling can expose partial data or leave the dashboard stale | None |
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

1. **Decision track: T008, then T009 (complete).** The configuration, retention, and migration decisions are approved, and the specification is implementation-ready. No domain work remains gated on a product decision.
2. **Foundation track: T010, followed by T013, T011, and T014.** T010 is a medium-risk, high-gain workspace enabler. After it, prioritize T013 as the low-risk, high-gain API-skeleton quick win. T011 enables local database work; T014 is higher risk but high value and must be completed before source integrations. T012 can now proceed after T009 and T011; complete T015 after all Phase 1 backend prerequisites.

The decision track is complete. Domain work may proceed now that T009 has approved the specification; continue to respect the task dependencies below.

### Continue in dependency order

3. **Frontend shell**: T016-T017 scaffolding is already complete. Complete Phase 1 through T015 before remaining API-client/UI-state work in T018-T020, then proceed to feature UI in Phase 3.
4. **Resolve implementation artifacts within their assigned tasks**: document the data model/stable-key design in T012; define shared API contracts in T018; verify Atlassian API behavior, permissions, volume, and refresh duration before source-client implementation in T021; make the non-secret configuration schema an explicit output of T014; and test retention enforcement in T022.
5. **Sequential feature slices**: T021 -> T022 -> T023 -> T024 -> T025 -> T026 -> T027 -> T028 -> T029 -> T030. Keep this order so each slice is accepted before the next, as the plan requires.
6. **Integrated verification**: T031 -> T032 -> T033 -> T034 after the feature slices.

### Dependency sequencing in `tasks.md`

The task graph preserves already-completed T016-T017 scaffold work and gates remaining Phase 2 API-client/UI-state work on T015. T025 depends on T024 and T027 depends on T026, enforcing sequential feature slices. Design artifacts and research are explicit acceptance outputs of T012, T018, T021, T014, and T022, rather than untracked assumptions. T011 remains dependent on T010 as a workspace sequencing choice; this is not a technical blocker.

## Cross-Document Gaps and Inconsistencies

### Product decisions are resolved

T001-T008 are approved and recorded, and T009 marks the feature specification approved for implementation. Atlassian API research/permissions and measurable browser, accessibility, performance, and availability targets remain explicitly deferred to T021 and T033; these are not product-decision blockers, but must be resolved at those tasks before source integration/final acceptance.

### Reporting window and ticket scope (resolved by T003)

T003 fixes historical collection at a rolling 90 days, selects historical tickets by `created` or latest `resolutiondate`, and requires a separate all-age query for current open backlog. T008 now defines retention: open in-scope tickets remain in the current snapshot only while open/in scope; after closure or leaving scope, retain them only if still eligible for the historical window. FR-021 also requires 90-day refresh metadata retention, pruning unneeded roster history, and backup expiry no later than contained records.

### Task dependencies now enforce the stated sequence

- T016-T017 are already-completed setup scaffolds; remaining Phase 2 work (T018-T019) depends on T015, and T020 depends on those tasks.
- T025 depends on T024 and T027 depends on T026, so feature slices remain sequential as required by the plan.
- T011 depends on T010 even though Dockerized PostgreSQL setup is not technically dependent on workspace manifests. This is not a blocker; retain it as the chosen workspace setup order.

### Missing implementation artifacts or explicit tasks

1. **Domain data model**: T012 must document stable keys, relationships, history, and retention as part of its migration/schema acceptance; no separate task is needed.
2. **API contracts**: T018 now explicitly defines shared contracts for overview, people, team, refresh-status, and error responses before feature APIs.
3. **Atlassian API research**: T021 now requires verification of current Jira/JSM/Confluence behavior, permissions, request volume, cache needs, and expected refresh duration before source-client implementation.
4. **Configuration schema**: T014 must implement and validate the approved `config/config.yaml` schema and update the example configuration, including field-specific startup errors.
5. **Retention enforcement**: T022 now owns purge behavior and boundary tests for reporting records, roster history, and refresh-attempt metadata under FR-021.
6. **Legacy CSV components**: T034 now requires retiring or repurposing legacy CSV placeholders only after the web replacement is accepted.
7. **Quality targets**: T033 now requires agreement on supported browsers/devices and measurable accessibility, performance, and availability targets before acceptance.

### Privacy and metric risks are represented and testable, with a residual inference risk

- T006 now specifies the allowed team aggregates and API-side suppression threshold: five unique Jira issues for ticket/SLA cells and five distinct contributing roster members for Confluence activity cells, applied after T004 filters. T030 and T032 must verify suppression without leaking values or threshold basis. The approved policy retains the T004 date/priority filters and does not add protection against inference from repeated overlapping queries; this remains a residual privacy risk.
- T002, T004, and T005 now define metric formulas, filter semantics, Confluence event counting, and roster attribution; T024, T026-T029 must verify those approved rules with fixtures and ensure issue-history and effective-dated roster data are available.
- Data minimization is reflected in FR-002 and the Ticket entity: T008 approved not persisting summaries, and T012/T023 must preserve that exclusion.

## Recommended Follow-Up

1. Proceed with implementation in dependency order; T008/T009 are complete. T012 is now unblocked by the approved specification and completed database setup.
2. Deliver the data model, API contracts, Atlassian research, configuration schema, and retention enforcement as acceptance outputs of T012, T018, T021, T014, and T022 respectively.
3. Enforce Phase 1-before-Phase 2 and sequential feature-slice dependencies in `tasks.md`.
4. Agree quality targets at T033 and retire/repurpose legacy CSV placeholders at T034 only after web replacement acceptance.
