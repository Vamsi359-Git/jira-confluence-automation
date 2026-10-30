- Apply this instruction when implementing or testing the Atlassian export tasks in `work/module03-task/backlog.md` (fetch, map to CSV, test).
- Pattern 1: paginated API fetch with rate limiting.
  + **Input**: endpoint path, query params, the response key that holds the items, and the pagination style (`nextPageToken`, or `start`/`limit` with `_links.next`).
  + **Processing**:
    + Implement one shared generator in `http_client.py`, for example `paginate(path, params, items_key)`.
    + Send every request through the shared session with auth and a timeout.
    + On HTTP 429, wait for `Retry-After` seconds, then retry up to a capped count.
    + Follow the next-page marker until none is returned.
    + Reuse it for backlog tasks 2.2, 2.4, 2.9, 2.10, 2.11.
  + **Output**: an iterator of raw item dicts, in API order, with no duplicates across pages.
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
    + Convert dates to ISO 8601 and flags to `true`/`false`.
    + Write files through the shared CSV writer: write a temp file, then replace the target.
    + Reuse the same column lists for schema validation (backlog task 4.8).
    + Reuse it for backlog tasks 2.3, 2.5, 2.7, 2.12, 3.1.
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
    + Reuse it for backlog tasks 4.1 to 4.9.
  + **Output**: `pytest` tests named `test_[module]_[scenario]`, each asserting exact row counts and field values.
  + **Constraints**:
    + No live network calls and no real credentials in tests or fixtures.
    + Fixtures contain synthetic data only.
    + Tests must not depend on run order or leftover files in `output/`.
- Before finishing, tick the completed tasks in `work/module03-task/backlog.md` and run `pytest`.
