- Use `tools/confluence_page_events.py` when asked to derive Confluence created/edited activity from page version history (backlog task 2.10).
  + Do not use for comments (separate endpoint) or for finding pages by space; pass known page IDs.
- Prerequisites:
  + `requests` installed in the active environment (`pip install requests`).
  + Environment variables `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` set. Never print or log them; never pass them as arguments.
- Collect inputs. Ask for any that are missing; do not guess:
  + `base_url` — Atlassian site, e.g. `https://example.atlassian.net`.
  + `page_ids` — one or more Confluence page IDs, space-separated.
  + `--window-days` — look-back window, positive integer; default `90`.
  + `--output` — CSV path; omit to print to stdout.
- Invoke from the workspace root: `python tools/confluence_page_events.py <base_url> <page_ids...> [--window-days N] [--output <file>]`.
  + Example: `python tools/confluence_page_events.py https://example.atlassian.net 12345 67890 --window-days 30 --output output/page_events.csv`
- Output columns, in order: `activity_date`, `person_id`, `activity_type`, `page_id`.
  + Version 1 is `page_created`; later versions are `page_edited`.
  + Only versions inside the window are kept; `person_id` is the author account ID.
  + Output is not filtered to the roster; filter to team members afterwards.
- Behavior to expect:
  + Duplicate page IDs are fetched once.
  + HTTP 429 is retried using `Retry-After`, then fails with a clear error.
  + Per-page event counts are logged to stderr.
- Present results:
  + Report events per page and the total, plus the window used.
  + Show the output path, or a few sample rows if printed to stdout.
  + Do not paste credentials or page content.
