import argparse
import csv
import logging
import os
import sys
import time
from datetime import datetime, timedelta, timezone

import requests

COLUMNS = ["activity_date", "person_id", "activity_type", "page_id"]
TIMEOUT_SECONDS = 30
MAX_RETRIES = 3
PAGE_SIZE = 50

log = logging.getLogger("confluence_page_events")


def get_json(session, url, params):
    for attempt in range(MAX_RETRIES + 1):
        response = session.get(url, params=params, timeout=TIMEOUT_SECONDS)
        if response.status_code == 429:
            if attempt == MAX_RETRIES:
                raise RuntimeError(f"Rate limited after {MAX_RETRIES} retries: {url}")
            time.sleep(float(response.headers.get("Retry-After", 1)))
            continue
        response.raise_for_status()
        return response.json()


def fetch_versions(session, base_url, page_id):
    url = f"{base_url}/wiki/rest/api/content/{page_id}/version"
    start = 0
    while True:
        data = get_json(session, url, {"start": start, "limit": PAGE_SIZE})
        results = data.get("results", [])
        yield from results
        if len(results) < PAGE_SIZE:
            return
        start += PAGE_SIZE


def parse_when(value):
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def derive_events(page_id, versions, window_start):
    """Version 1 is page_created, later versions are page_edited; only versions inside the window."""
    for version in versions:
        when = parse_when(version["when"])
        if when < window_start:
            continue
        yield {
            "activity_date": when.date().isoformat(),
            "person_id": (version.get("by") or {}).get("accountId", ""),
            "activity_type": "page_created" if version["number"] == 1 else "page_edited",
            "page_id": page_id,
        }


def main():
    parser = argparse.ArgumentParser(description="Derive Confluence created/edited events from page version history.")
    parser.add_argument("base_url", help="Atlassian site URL, e.g. https://example.atlassian.net")
    parser.add_argument("page_ids", nargs="+", help="one or more Confluence page IDs")
    parser.add_argument("--window-days", type=int, default=90, help="only versions from the last N days (default: 90)")
    parser.add_argument("--output", default="-", help="CSV path (default: stdout)")
    args = parser.parse_args()

    if args.window_days <= 0:
        parser.error("--window-days must be positive")

    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stderr)

    email = os.environ.get("ATLASSIAN_EMAIL")
    token = os.environ.get("ATLASSIAN_API_TOKEN")
    if not email or not token:
        parser.error("set ATLASSIAN_EMAIL and ATLASSIAN_API_TOKEN environment variables")

    session = requests.Session()
    session.auth = (email, token)
    session.headers["Accept"] = "application/json"

    base_url = args.base_url.rstrip("/")
    window_start = datetime.now(timezone.utc) - timedelta(days=args.window_days)
    rows = []
    for page_id in dict.fromkeys(args.page_ids):
        events = list(derive_events(page_id, fetch_versions(session, base_url, page_id), window_start))
        log.info("page %s: %d events in window", page_id, len(events))
        rows.extend(events)

    out = sys.stdout if args.output == "-" else open(args.output, "w", encoding="utf-8", newline="")
    try:
        writer = csv.DictWriter(out, fieldnames=COLUMNS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    finally:
        if out is not sys.stdout:
            out.close()


if __name__ == "__main__":
    main()
