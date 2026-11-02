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
