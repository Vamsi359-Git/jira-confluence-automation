- Use `tools/fetch_sla.py` when asked to fetch Jira Service Management SLA data for tickets (backlog task 2.4) or to produce `sla.csv` rows.
  + Do not use for ticket fields (summary, status, assignee); those come from the Jira search export.
- Prerequisites:
  + `requests` installed in the active environment (`pip install requests`).
  + Environment variables `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` set. Never print or log them; never pass them as arguments.
- Collect inputs. Ask for any that are missing; do not guess:
  + `base_url` — Jira site, e.g. `https://example.atlassian.net`.
  + `issue_keys` — one or more keys, space-separated, e.g. `SUP-1 SUP-2`.
  + `--output` — CSV path; omit to print to stdout.
- Invoke from the workspace root: `python tools/fetch_sla.py <base_url> <issue_keys...> [--output <file>]`.
  + Example: `python tools/fetch_sla.py https://example.atlassian.net SUP-1 SUP-2 --output output/sla.csv`
- Output columns, in order: `issue_key`, `sla_name`, `goal_ms`, `elapsed_ms`, `breached`, `ongoing`.
  + Uses the latest completed cycle if present, otherwise the ongoing cycle (`ongoing=true`).
  + Booleans are written as `true` / `false`.
- Behavior to expect:
  + Tickets returning 404 (non-JSM issues) are skipped; a log line goes to stderr.
  + Duplicate keys are requested once.
  + HTTP 429 is retried using `Retry-After`, then fails with a clear error.
- Present results:
  + Report the number of SLA rows written and the number of skipped tickets.
  + Show the output path, or a few sample rows if printed to stdout.
  + Do not paste credentials or full API responses.
