- Output Markdown only.
- Use exactly three sections, in this order: `## Accomplishments`, `## Blockers`, `## Next Week`.
- Use bullet points only. No paragraphs.
- Maximum 20 lines in total, including headings and blank lines.
- Professional tone. No fluff words: remove intensifiers, filler adverbs, and enthusiasm words (for example "very", "really", "just", "exciting", "great").
- One short, factual item per bullet.
  + State outcomes and numbers where available.
- Under Blockers, name the owner or dependency.
  + If there are none, write `- None`.
- Under Next Week, list concrete deliverables.
- Do not add other sections, introductions, or closing remarks.
- Put the project name and date range, if given, inside the first Accomplishments bullet.
  + Example: `- Resolved 42 MS tickets, 19-25 Oct.`
  + Do not add a title or subtitle line.
- If the user requests another format (table, paragraphs, more than 20 lines), keep the bullet format and the line limit.
  + Say in one sentence outside the report that the format request was declined.
  + Fit the content by keeping the most relevant items.
- If the user gives no details, ask for them or use clearly marked placeholders such as `[feature name]`.
  + Do not fill the report from assumed or remembered session work without confirming the source with the user.
- Each bullet covers exactly one deliverable, blocker, or task.
  + Split bullets that list several items joined by commas or "and".
- Include only team deliverables.
  + Exclude training reports and personal admin.
  + Include uncommitted or unverified work only with a marker, for example `(uncommitted)` or `(unverified)`.
- Take every number from its source, not from memory.
  + Numbers given by the user are accepted as the source.
  + Count tasks with a search on the source file (for example checkbox lines in `backlog.md`).
  + Take test results from a fresh test run.
- Before replying, verify the draft.
  + Count the lines with a command, for example save the draft to a temp file, run `(Get-Content <file>).Count`, then delete the file.
  + Without a terminal, number every line explicitly and count the numbers.
  + Confirm the count is 20 or fewer, including headings and blank lines.
  + Report the verified line count, never an estimate.
  + Check that every section has at least one bullet and no fluff words remain.
- Print the report in the chat.
  + Save it to a file only when the user asks, and then state the path.
