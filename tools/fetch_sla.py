import argparse
import csv
import logging
import os
import sys
import time

import requests

COLUMNS = ["issue_key", "sla_name", "goal_ms", "elapsed_ms", "breached", "ongoing"]
TIMEOUT_SECONDS = 30
MAX_RETRIES = 3
PAGE_SIZE = 50

log = logging.getLogger("fetch_sla")


def get_json(session, url, params):
    """GET with Retry-After handling on 429. Returns None on 404."""
    for attempt in range(MAX_RETRIES + 1):
        response = session.get(url, params=params, timeout=TIMEOUT_SECONDS)
        if response.status_code == 429:
            if attempt == MAX_RETRIES:
                raise RuntimeError(f"Rate limited after {MAX_RETRIES} retries: {url}")
            time.sleep(float(response.headers.get("Retry-After", 1)))
            continue
        if response.status_code == 404:
            return None
        response.raise_for_status()
        return response.json()


def fetch_sla_values(session, base_url, issue_key):
    """Return all SLA entries for a ticket, or None if the ticket has no SLA endpoint."""
    url = f"{base_url}/rest/servicedeskapi/request/{issue_key}/sla"
    values, start = [], 0
    while True:
        data = get_json(session, url, {"start": start, "limit": PAGE_SIZE})
        if data is None:
            return None
        values.extend(data.get("values", []))
        if data.get("isLastPage", True):
            return values
        start += data.get("limit", PAGE_SIZE)


def map_sla(issue_key, sla):
    """Use the latest completed cycle if present, otherwise the ongoing cycle."""
    completed = sla.get("completedCycles") or []
    cycle = completed[-1] if completed else sla.get("ongoingCycle")
    if not cycle:
        return None
    return {
        "issue_key": issue_key,
        "sla_name": sla.get("name", ""),
        "goal_ms": (cycle.get("goalDuration") or {}).get("millis", ""),
        "elapsed_ms": (cycle.get("elapsedTime") or {}).get("millis", ""),
        "breached": "true" if cycle.get("breached") else "false",
        "ongoing": "false" if completed else "true",
    }


def main():
    parser = argparse.ArgumentParser(description="Fetch Jira Service Management SLA data per ticket to CSV.")
    parser.add_argument("base_url", help="Jira base URL, e.g. https://example.atlassian.net")
    parser.add_argument("issue_keys", nargs="+", help="one or more issue keys, e.g. SUP-1 SUP-2")
    parser.add_argument("--output", default="-", help="CSV path (default: stdout)")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stderr)

    email = os.environ.get("ATLASSIAN_EMAIL")
    token = os.environ.get("ATLASSIAN_API_TOKEN")
    if not email or not token:
        parser.error("set ATLASSIAN_EMAIL and ATLASSIAN_API_TOKEN environment variables")

    session = requests.Session()
    session.auth = (email, token)
    session.headers["Accept"] = "application/json"

    base_url = args.base_url.rstrip("/")
    rows = []
    for key in dict.fromkeys(args.issue_keys):  # dedupe, keep order: one call per ticket
        values = fetch_sla_values(session, base_url, key)
        if values is None:
            log.info("skipped %s: no SLA (404)", key)
            continue
        rows.extend(row for row in (map_sla(key, sla) for sla in values) if row)

    out = sys.stdout if args.output == "-" else open(args.output, "w", encoding="utf-8", newline="")
    try:
        writer = csv.DictWriter(out, fieldnames=COLUMNS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    finally:
        if out is not sys.stdout:
            out.close()
    log.info("wrote %d SLA rows", len(rows))


if __name__ == "__main__":
    main()
