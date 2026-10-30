- Apply this instruction when implementing or testing the Atlassian export tasks in `work/module03-task/backlog.md` (fetch, map to CSV, test).
- Order: finish the auth helper and shared session first. Until then, pass a plain `requests.Session`.
- Pattern 1: paginated API fetch with rate limiting.
  + **Input**: endpoint path, query params, the response key that holds the items, and the pagination style (`nextPageToken`, or `start`/`limit` with `_links.next`).
  + **Processing**:
    + Implement one shared generator in `http_client.py`, for example `paginate(path, params, items_key)`.
    + Send every request through the shared session with auth and a timeout.
    + On HTTP 429, wait for `Retry-After` seconds, then retry up to a capped count.
    + Follow the next-page marker until none is returned.
    + The helper supports `nextPageToken` today. Add `start`/`limit` with `_links.next` to the same helper, with tests, before the first Confluence task.
    + Reuse it for every fetch task in the backlog (Jira search, SLA, Confluence search, versions, comments).
  + **Output**: an iterator of raw item dicts, in API order.
  + **Constraints**:
    + Never write a pagination loop outside the shared helper.
    + Request only the fields needed (no descriptions or page bodies).
    + Never log credentials or response bodies, only counts per page.
    + Raise a descriptive error after the retry cap is reached.
- Pattern 2: map records to CSV rows.
  + **Input**: raw item dicts from pattern 1 and the column list for the target file (`tickets.csv`, `sla.csv`, `confluence_activity.csv`, `team.csv`).
  + **Processing**:
    + Define each file's columns once, as an ordered list in one `schemas` location.
    + Write one mapping function per file that returns a dict containing exactly those columns.
    + Use `""` for missing values (unassigned, no priority).
    + Pass API timestamps through unchanged when they are already ISO 8601 (Jira returns `2026-09-01T09:00:00.000+0000`). Convert only other formats.
    + Write flags as `true`/`false`.
    + Write files through the shared CSV writer: write a temp file, then replace the target.
    + Reuse the same column lists for schema validation.
    + Reuse it for every mapping task in the backlog (tickets, SLA, team, Confluence activity) and the CSV writer.
  + **Output**: a list of row dicts with fixed column order, then a CSV in `output_dir` using UTF-8 and a header row.
  + **Constraints**:
    + No columns outside the data model in `project_spec.md`, section 5.
    + No ticket descriptions, page bodies, or comment bodies (N6).
    + A re-run fully overwrites the file (N4).
    + Mapping functions are pure: no network calls and no file writes.
- Pattern 3: test with shared fixtures.
  + **Input**: sample API responses stored as JSON files in `tests/fixtures/` (Jira, JSM SLA, Confluence), one per scenario.
  + **Processing**:
    + Mock the HTTP layer only, not the mapping functions.
    + For each module write cases for the normal path, missing fields, empty results, multi-page results, and HTTP 429 then success.
    + Use one shared `conftest.py` loader for fixtures.
    + Run one schema check on the produced CSVs: column names and order, no forbidden columns (`description`, `body`), and every `sla.csv` `issue_key` present in `tickets.csv`.
    + Reuse it for every test task in the backlog.
  + **Output**: `pytest` tests named `test_[module]_[scenario]`, each asserting exact row counts and field values.
  + **Constraints**:
    + No live network calls and no real credentials in tests or fixtures.
    + Fixtures contain synthetic data only.
    + Tests must not depend on run order or leftover files in `output/`.
- Before finishing, run the tests from `work/module03-task` with `.\.venv\Scripts\python.exe -m pytest`.
- Tick a backlog task only when its acceptance note is met and the tests pass. Leave partial work unticked.
