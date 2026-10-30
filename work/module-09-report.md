# Module 09 Completion Report

## Tracked Files
.gitignore
README.md
TODO.md
backlog.md
calculator.py
csv_to_json.py
main.py
project_spec.md

## Backlog Commit History
0562cef (HEAD -> master) Add implementation backlog and update TODO progress

## backlog.md Contents
# Implementation Backlog: Contributor Analytics Dashboard

Source: [project_spec.md](project_spec.md). Each task lists the spec reference and an acceptance note.

Stack: Python, `requests`, `PyYAML`, `pytest`, flat module layout.
Priority order: Jira tickets and SLA (F1-F3) first, then Confluence (F4), then Power BI.

## Phase 1: Setup

- [ ] **1.1 Add dependency manifest** (spec 8.1)
  Create `requirements.txt` with `requests`, `PyYAML`, `pytest`. Accept: `pip install -r requirements.txt` succeeds in `.venv`.
- [ ] **1.2 Define flat module layout** (spec 3)
  Files: `config.py`, `auth.py`, `http_client.py`, `jira_export.py`, `sla_export.py`, `confluence_export.py`, `csv_writer.py`, `export.py` (entry point), `tests/`. Accept: empty modules import without error.
- [ ] **1.3 Create `config.example.yaml`** (spec 6, F6, F7)
  Include `jira_base_url`, `confluence_base_url`, `jql_filter`, `confluence_spaces`, `window_days`, `output_dir`, `team`. Accept: contains placeholders only, no secrets.
- [ ] **1.4 Git-ignore local config and output** (N3, N6)
  Add `config.yaml` and `output/` to `.gitignore`. Accept: `git status` ignores both.
- [ ] **1.5 Implement config loader** (F6, F7, N1)
  Load YAML, validate required keys, default `window_days` to 90, reject missing or empty roster. Accept: clear error message naming the missing key.
- [ ] **1.6 Implement auth helper** (N3)
  Read `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` from the environment and build the Basic auth header. Accept: fails fast with a clear error if either variable is missing; token never logged.
- [ ] **1.7 Implement shared HTTP client** (N5)
  Wrap `requests.Session` with auth, timeouts, and 429 handling that honours `Retry-After` with a capped retry count. Accept: retries then raises a descriptive error on persistent failure.
- [ ] **1.8 Add logging setup**
  Log progress and counts, never credentials or ticket text. Accept: log output shows records fetched per stage.

## Phase 2: Core Features

### 2A. Jira tickets and SLA (priority 1)

- [ ] **2.1 Build JQL with window** (F6, N1, 4.1)
  Compose `<jql_filter> AND updated >= -{window_days}d`. Accept: unit-testable function returns the expected string, handles filters containing `ORDER BY`.
- [ ] **2.2 Fetch tickets with pagination** (F2, N5, 4.1)
  Call `GET /rest/api/3/search/jql`, follow `nextPageToken` until the last page, request only needed fields. Accept: all pages collected; no description field requested (N6).
- [ ] **2.3 Map issues to `tickets.csv` rows** (5)
  Columns: `issue_key`, `summary`, `priority`, `status`, `assignee_id`, `created`, `resolved`, `is_resolved`. Accept: unassigned tickets and missing priority produce empty values, dates are ISO 8601.
- [ ] **2.4 Fetch SLA data per ticket** (F1, 4.1)
  Call `GET /rest/servicedeskapi/request/{key}/sla`, paginate where needed. Accept: tickets without SLAs (non-JSM issues, 404) are skipped with a log line, not a crash.
- [ ] **2.5 Map SLA cycles to `sla.csv` rows** (F1, 5)
  Columns: `issue_key`, `sla_name`, `goal_ms`, `elapsed_ms`, `breached`, `ongoing`. Accept: uses the completed cycle if present, otherwise the ongoing cycle.
- [ ] **2.6 Cache SLA results by ticket** (9: SLA API cost)
  Skip repeat calls within a run; optionally reuse results for tickets already resolved. Accept: no ticket is requested twice in one run.
- [ ] **2.7 Write `team.csv` from roster** (F7, 5)
  Columns: `person_id`, `display_name`. Accept: row count equals roster size.
- [ ] **2.8 Flag tickets for team members** (F3)
  Keep all tickets but ensure `assignee_id` matches roster IDs so per-person throughput works. Accept: log count of tickets with assignees outside the roster.

### 2B. Confluence (priority 2, after Jira and SLA)

- [ ] **2.9 Search pages in window by space** (F4, 4.2)
  Call `GET /wiki/rest/api/search` with CQL for configured spaces and `lastmodified >= now("-{window_days}d")`, paginate. Accept: returns page IDs and space keys only (N6).
- [ ] **2.10 Derive created and edited events from version history** (F4, 4.2)
  Call `GET /wiki/rest/api/content/{id}/version`; version 1 is `page_created`, later versions are `page_edited`; keep only versions inside the window. Accept: each event has date and author account ID.
- [ ] **2.11 Fetch comments** (F4, 4.2)
  Call `GET /wiki/rest/api/content/{id}/child/comment`, paginate, keep date and author only. Accept: no comment bodies are stored (N6).
- [ ] **2.12 Filter to roster and write `confluence_activity.csv`** (F4, 5)
  Columns: `activity_date`, `person_id`, `activity_type`, `page_id`, `space_key`. Accept: `activity_type` limited to `page_created`, `page_edited`, `comment`.

## Phase 3: Integration

- [ ] **3.1 Implement CSV writer with idempotent overwrite** (N4, 5)
  Write to a temp file then replace the target so a failed run does not leave partial files. Accept: re-running overwrites with a fresh window; fixed column order.
- [ ] **3.2 Create `export.py` entry point** (8.5)
  Run config load, auth, tickets, SLA, Confluence, write CSVs in order. Accept: single command produces all four CSVs in `output_dir`.
- [ ] **3.3 Add stage selection flags**
  Options such as `--skip-confluence` so Jira and SLA can run alone first. Accept: Jira-only run produces `tickets.csv`, `sla.csv`, `team.csv`.
- [ ] **3.4 Set exit codes and error summary** (N2)
  Non-zero exit on failure so Task Scheduler reports it. Accept: failed auth or API error returns non-zero.
- [ ] **3.5 Add Task Scheduler wrapper** (N2)
  Provide a `run_export.bat` or PowerShell script that activates `.venv` and runs `export.py`. Accept: runs unattended with environment variables supplied by the scheduler account.
- [ ] **3.6 Dry-run against live Atlassian site** (9: open items)
  Fill in real URL, JQL, spaces, roster (account IDs). Accept: CSVs generated from live data and spot-checked against the Jira UI.
- [ ] **3.7 Import CSVs into Power BI Desktop** (7)
  Load the four CSVs, set relationships (`tickets`/`sla` on `issue_key`, `team` to `assignee_id` and `person_id`), add a date table. Accept: relationships validate with no ambiguity.
- [ ] **3.8 Build DAX measures** (F1, F2, F3, F4)
  SLA compliance %, created vs. resolved by date, current open count, resolved per person, Confluence activity per person. Accept: values match manual counts for a sample.
- [ ] **3.9 Build report pages** (7)
  Delivery overview, People (private), Team view (shareable, no per-person visuals). Accept: matches the page and visual table in the spec.
- [ ] **3.10 Add slicers** (F5)
  Date range, person, priority. Accept: slicers filter all relevant visuals; 30-day filter works (N1).
- [ ] **3.11 Apply privacy controls and disclaimer** (2.3)
  Restrict per-person pages or workspace; add the note that counts are context, not a performance score. Accept: Team view contains no per-person data.
- [ ] **3.12 Decide refresh approach** (9: Gateway)
  Choose Power BI Desktop local refresh or Service with data gateway. Accept: decision recorded and refresh tested once.

## Phase 4: Testing

- [ ] **4.1 Set up pytest and fixtures**
  Add `tests/` with sample Jira, JSM SLA, and Confluence JSON responses. Accept: `pytest` runs and discovers tests.
- [ ] **4.2 Test config loader** (F6, F7)
  Cases: valid file, missing key, empty roster, default `window_days`. Accept: each case asserts the expected result or error.
- [ ] **4.3 Test auth helper** (N3)
  Cases: both variables set, one missing, none set. Accept: no credentials appear in error text.
- [ ] **4.4 Test HTTP client retry** (N5)
  Mock 429 with `Retry-After`, then 200; mock persistent 429. Accept: waits per header, stops after max retries.
- [ ] **4.5 Test Jira pagination and ticket mapping** (F2)
  Mock multi-page results, unassigned, missing priority, resolved and unresolved. Accept: row count and field values match fixtures.
- [ ] **4.6 Test SLA mapping** (F1)
  Cases: completed cycle, ongoing cycle, breached, no SLA, 404. Accept: `breached` and `ongoing` values correct.
- [ ] **4.7 Test Confluence event derivation** (F4)
  Cases: created versus edited, versions outside window, authors outside roster, comments. Accept: event types and counts match fixtures.
- [ ] **4.8 CSV schema validation** (5, N6)
  Assert column names and order per file, no forbidden columns (description, body), foreign keys in `sla.csv` exist in `tickets.csv`. Accept: validation runs on generated output and in tests.
- [ ] **4.9 Test idempotent write** (N4)
  Run the writer twice with different data. Accept: second run fully replaces the first, no leftover temp files.
- [ ] **4.10 Verify no secrets in repo or logs** (N3)
  Scan code, config, and log output. Accept: no token or email values present.

## Phase 5: Documentation

- [ ] **5.1 Update README with setup and run steps** (8.6)
  Install, copy `config.example.yaml` to `config.yaml`, set environment variables, run `export.py`. Accept: a new user can produce CSVs from the README alone.
- [ ] **5.2 Document configuration reference** (6)
  Describe each key, including how to find Atlassian account IDs. Accept: covers the account-ID risk in spec section 9.
- [ ] **5.3 Document Task Scheduler setup** (N2, 8.6)
  Step-by-step for the daily job, including environment variables and working directory. Accept: steps verified with a test run.
- [ ] **5.4 Document Power BI import and refresh** (8.6, 9: Gateway)
  Cover loading CSVs, relationships, refresh options, and gateway need. Accept: steps match the final report.
- [ ] **5.5 Document privacy and usage guidance** (2.3)
  State who sees which pages and that activity counts are context only. Accept: matches the disclaimer on the dashboard.
- [ ] **5.6 Document data model and known limits** (5, 9)
  Include the CSV schemas, SLA call cost, and Confluence attribution caveats. Accept: lists out-of-scope items from spec section 1.
- [ ] **5.7 Update `TODO.md` progress notes**
  Keep the high-level task list aligned with this backlog. Accept: phases in `TODO.md` map to the phases here.
