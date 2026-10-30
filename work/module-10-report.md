# Module 10 Completion Report

## Instruction Files
```
Mode   LastWriteTime       Length Name                              
----   -------------       ------ ----                              
-a---- 30-10-2026 15:36:44    727 create-status-report.agent.md     
-a---- 30-10-2026 15:35:53  16576 creating-instructions.agent.md    
-a---- 30-10-2026 15:50:46   3414 implement-export-patterns.agent.md
-a---- 30-10-2026 15:50:46   1512 main.agent.md                     
```

## main.agent.md Contents
# Instructions Catalog

Each entry below is an instruction file with a one-line description. Optional sub-fields after `+`:
- **Keywords** — trigger words/phrases: if user's request matches, load this instruction.
- **Target** — file glob pattern: if current file or context matches, consider this instruction relevant.
- **Exceptions** — edge cases or clarifications that don't fit in the one-liner.

---

- [`./instructions/creating-instructions.agent.md`](./creating-instructions.agent.md) — create, update, and register instructions, prompts, and skills; bootstrap the instruction infrastructure.
  + Keywords: create instruction, update instruction, new instruction, skill, catalog, bootstrap, set up instructions
  + Target: `instructions/**`, `.github/prompts/**`

- [`./instructions/create-status-report.agent.md`](./create-status-report.agent.md) — generate a weekly status report in Markdown (accomplishments, blockers, next week; bullets only, maximum 20 lines).
  + Keywords: status report, weekly report, weekly status, team update

- [`./instructions/implement-export-patterns.agent.md`](./implement-export-patterns.agent.md) — implement the repeated export patterns from the backlog: paginated API fetch, record-to-CSV mapping, and fixture-based tests (input, processing, output, constraints).
  + Keywords: pagination, paginate, rate limit, Retry-After, CSV mapping, csv schema, fixtures, export tests, backlog tasks
  + Target: `work/module03-task/**`, `tests/**`

## Sample Instruction
- File: create-status-report.agent.md
- Contents:
- Output Markdown only.
- Use exactly three sections, in this order: `## Accomplishments`, `## Blockers`, `## Next Week`.
- Use bullet points only. No paragraphs.
- Maximum 20 lines in total, including headings and blank lines.
- Professional tone. No fluff words (for example "very", "really", "just", "exciting", "great").
- One short, factual item per bullet.
  + State outcomes and numbers where available.
- Under Blockers, name the owner or dependency.
  + If there are none, write `- None`.
- Under Next Week, list concrete deliverables.
- Do not add other sections, introductions, or closing remarks.
- If the user gives no details, ask for them or use clearly marked placeholders such as `[feature name]`.
