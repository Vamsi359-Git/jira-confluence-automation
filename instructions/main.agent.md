# Instructions Catalog

Each entry below is an instruction file with a one-line description. Optional sub-fields after `+`:
- **Keywords** — trigger words/phrases: if user's request matches, load this instruction.
- **Target** — file glob pattern: if current file or context matches, consider this instruction relevant.
- **Exceptions** — edge cases or clarifications that don't fit in the one-liner.
- **Status** — `battle-tested` means the instruction was executed and reviewed, with the date.

---

- [`./instructions/creating-instructions.agent.md`](./creating-instructions.agent.md) — create, update, and register instructions, prompts, and skills; bootstrap the instruction infrastructure.
  + Keywords: create instruction, update instruction, new instruction, skill, catalog, bootstrap, set up instructions
  + Target: `instructions/**`, `.github/prompts/**`
  + Status: battle-tested (executed and reviewed 2026-10-30)

- [`./instructions/create-status-report.agent.md`](./create-status-report.agent.md) — generate a weekly status report in Markdown (accomplishments, blockers, next week; bullets only, maximum 20 lines).
  + Keywords: status report, weekly report, weekly status, team update
  + Status: battle-tested (executed 3 times and reviewed 2026-10-30)

- [`./instructions/implement-export-patterns.agent.md`](./implement-export-patterns.agent.md) — implement the repeated export patterns from the backlog: paginated API fetch, record-to-CSV mapping, and fixture-based tests (input, processing, output, constraints).
  + Keywords: pagination, paginate, rate limit, Retry-After, CSV mapping, csv schema, fixtures, export tests, export tasks
  + Target: `work/module03-task/**`
  + Exceptions: does not apply when creating or editing the backlog itself.
  + Status: battle-tested (executed and reviewed 2026-10-30)

- [`./instructions/calculate-compound-interest.agent.md`](./calculate-compound-interest.agent.md) — calculate compound interest with `tools/compound_interest.py` (inputs, CLI invocation, result presentation).
  + Keywords: compound interest, future value, interest earned, principal, annual rate, compounding
  + Target: `tools/compound_interest.py`
  + Exceptions: does not apply to simple interest, recurring contributions, or loan amortization.

- [`./instructions/use-fetch-sla.agent.md`](./use-fetch-sla.agent.md) — fetch Jira Service Management SLA data per ticket to CSV with `tools/fetch_sla.py`.
  + Keywords: SLA, sla.csv, servicedeskapi, breached, goal, elapsed, fetch SLA
  + Target: `tools/fetch_sla.py`
  + Exceptions: does not apply to ticket fields; needs `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN`.

- [`./instructions/use-confluence-page-events.agent.md`](./use-confluence-page-events.agent.md) — derive Confluence page_created/page_edited events from version history with `tools/confluence_page_events.py`.
  + Keywords: Confluence, page version, page_created, page_edited, confluence activity, version history
  + Target: `tools/confluence_page_events.py`
  + Exceptions: does not cover comments or page search; needs `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN`.

- [`./instructions/use-dashboard-metrics.agent.md`](./use-dashboard-metrics.agent.md) — compute SLA compliance, created vs. resolved, open count, and per-person counts from exported CSVs with `tools/dashboard_metrics.py`.
  + Keywords: dashboard metrics, DAX measures, SLA compliance, resolved per person, created vs resolved, open count
  + Target: `tools/dashboard_metrics.py`
  + Exceptions: does not fetch data; run the export first.
