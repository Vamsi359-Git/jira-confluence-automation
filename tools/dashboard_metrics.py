import argparse
import csv
from collections import Counter
from datetime import date


def read_rows(path):
    with open(path, encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def day(value):
    """ISO 8601 timestamp or date to a date; empty string to None."""
    return date.fromisoformat(value[:10]) if value else None


def in_range(d, start, end):
    return d is not None and (start is None or d >= start) and (end is None or d <= end)


def main():
    parser = argparse.ArgumentParser(description="Compute dashboard measures from exported CSVs.")
    parser.add_argument("tickets_csv", help="tickets.csv path")
    parser.add_argument("sla_csv", help="sla.csv path")
    parser.add_argument("--confluence-csv", help="confluence_activity.csv path (adds activity per person)")
    parser.add_argument("--start", type=date.fromisoformat, help="range start, YYYY-MM-DD")
    parser.add_argument("--end", type=date.fromisoformat, help="range end, YYYY-MM-DD")
    args = parser.parse_args()

    tickets = read_rows(args.tickets_csv)
    sla = read_rows(args.sla_csv)

    created = [t for t in tickets if in_range(day(t["created"]), args.start, args.end)]
    resolved = [t for t in tickets if in_range(day(t["resolved"]), args.start, args.end)]
    open_now = [t for t in tickets if t["is_resolved"] != "true"]

    # Compliance counts only finished cycles; ongoing ones have no final outcome.
    finished = [s for s in sla if s["ongoing"] != "true"]
    breached = sum(1 for s in finished if s["breached"] == "true")
    compliance = f"{100 * (len(finished) - breached) / len(finished):.1f}%" if finished else "n/a"

    print(f"SLA compliance:   {compliance} ({len(finished) - breached}/{len(finished)} finished cycles within goal)")
    print(f"Created:          {len(created)}")
    print(f"Resolved:         {len(resolved)}")
    print(f"Currently open:   {len(open_now)}")

    resolved_per_person = Counter(t["assignee_id"] or "(unassigned)" for t in resolved)
    print("\nResolved per person:")
    for person, count in resolved_per_person.most_common():
        print(f"  {person}: {count}")

    if args.confluence_csv:
        activity = [
            r for r in read_rows(args.confluence_csv) if in_range(day(r["activity_date"]), args.start, args.end)
        ]
        print("\nConfluence activity per person:")
        for person, count in Counter(r["person_id"] for r in activity).most_common():
            print(f"  {person}: {count}")


if __name__ == "__main__":
    main()
