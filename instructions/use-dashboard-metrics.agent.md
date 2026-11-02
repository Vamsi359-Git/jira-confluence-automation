- Use `tools/dashboard_metrics.py` when asked for dashboard measures from exported CSVs (backlog task 3.8): SLA compliance, created vs. resolved, open count, resolved per person, Confluence activity per person.
  + Use it to cross-check Power BI DAX values against manual counts.
  + Do not use it to fetch data; run the export first.
- Prerequisites:
  + `tickets.csv` with columns `issue_key`, `summary`, `priority`, `status`, `assignee_id`, `created`, `resolved`, `is_resolved`.
  + `sla.csv` with columns `issue_key`, `sla_name`, `goal_ms`, `elapsed_ms`, `breached`, `ongoing`.
  + Optional `confluence_activity.csv` with columns `activity_date`, `person_id`, `activity_type`, `page_id`, `space_key`.
  + Standard library only; no installs.
- Collect inputs. Ask for any that are missing; do not guess:
  + `tickets_csv`, `sla_csv` — paths to the CSVs.
  + `--confluence-csv` — optional path.
  + `--start`, `--end` — optional `YYYY-MM-DD` bounds, inclusive; omit for all dates.
- Invoke from the workspace root: `python tools/dashboard_metrics.py <tickets_csv> <sla_csv> [--confluence-csv <file>] [--start DATE] [--end DATE]`.
  + Example: `python tools/dashboard_metrics.py output/tickets.csv output/sla.csv --confluence-csv output/confluence_activity.csv --start 2026-10-01 --end 2026-10-31`
- Measure definitions:
  + SLA compliance — share of finished (`ongoing=false`) cycles that are not breached; `n/a` if none. The date range does not filter SLA rows.
  + Created / Resolved — tickets whose `created` / `resolved` date is in range.
  + Currently open — tickets with `is_resolved` not `true`, regardless of range.
  + Per person — grouped by `assignee_id` (`(unassigned)` if empty) or `person_id`.
- Present results:
  + Use the script output verbatim; do not recalculate.
  + State the date range and input files used.
  + Frame per-person counts as context, not a performance score (spec 2.3).
