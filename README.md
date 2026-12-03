# Jira/Confluence Automation

A small collection of Python utilities for Jira Service Management SLA data, Confluence page-version activity, and CSV-based dashboard metrics. The repository also includes a standalone compound-interest calculator.

## Utilities

| Tool | Purpose |
| --- | --- |
| `tools/fetch_sla.py` | Fetch SLA cycles for Jira Service Management issues and write them to CSV. Uses the latest completed cycle, or the ongoing cycle when none is complete. |
| `tools/confluence_page_events.py` | Derive page-created and page-edited events from Confluence version history for known page IDs. |
| `tools/dashboard_metrics.py` | Calculate SLA compliance, created and resolved ticket counts, currently open tickets, and per-person totals from exported CSV files. |
| `tools/compound_interest.py` | Calculate the final amount and interest earned for a lump-sum principal. |

The scripts are independent command-line tools; they do not run a scheduled service or fetch all dashboard inputs automatically. The planned automation workflows are tracked in [PROJECT_IDEAS.md](PROJECT_IDEAS.md).

## Backend API workspace

The Express API uses Node.js 22.18 or newer and npm 10 or newer. From the repository root:

```powershell
npm ci
npm run build
npm run typecheck
npm run lint
npm test
npm run dev:api
```

The API listens on port 3000 by default; set `PORT` to use another port. Check `GET /health/live` for process liveness and `GET /health/ready` for API and database readiness.

The API requires a valid non-secret `config/config.yaml` at startup. Copy `config/config.example.yaml` to `config/config.yaml` and replace the example URLs, JQL scope, spaces, and roster. Roster intervals use start-inclusive/end-exclusive dates, and intervals for the same account must not overlap. In PowerShell:

```powershell
Copy-Item config/config.example.yaml config/config.yaml
```

The local file is git-ignored; keep Atlassian credentials in environment variables only.

### Local PostgreSQL

Copy `.env.example` to `.env`, replace the placeholder password with a local random password in both `POSTGRES_PASSWORD` and `DATABASE_URL`, then run:

```powershell
docker-compose up -d
docker-compose ps
```

The Compose service uses PostgreSQL 15, binds only to localhost, persists data in a named volume, and reports health via `pg_isready`. `DATABASE_URL` is read by the API from `.env`; run `npm run dev:api` to start the API with that environment loaded. To stop the service, run `docker-compose down`; the named volume remains unless explicitly removed.

After PostgreSQL is healthy, create or upgrade the reporting schema with:

```powershell
npm run db:migrate
```

This applies pending versioned migrations from `apps/api/migrations/` using `DATABASE_URL` from the root `.env`. To roll back the latest migration in local development, run `npm run db:rollback`.

Run database connectivity and migration integration checks with:

```powershell
npm run test:database
```

Set `TEST_DATABASE_URL` to a disposable local PostgreSQL database. The test uses and removes a uniquely named schema so it does not change application tables.

### Frontend preview

Start the frontend development server with:

```powershell
npm run dev:web
```

Vite serves the frontend at `http://localhost:5173` by default and proxies `/api` requests to the Express API on port 3000. Browser API calls go through `apps/web/src/api/` and use runtime-validated contracts from `packages/shared/`; Atlassian credentials and source URLs remain server-side. The current pages and API route handlers are placeholders, so authentication and dashboard metrics are not implemented yet.

## Requirements

- Python 3
- `requests` for the Jira SLA and Confluence page-event tools

Install the HTTP dependency with:

```bash
python -m pip install requests
```

The dashboard metrics and compound-interest tools use only the Python standard library.

## Atlassian credentials

The Jira and Confluence tools read `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` from environment variables. Set them in your shell before running either tool. For PowerShell:

```powershell
$env:ATLASSIAN_EMAIL = "you@example.com"
$env:ATLASSIAN_API_TOKEN = "your-api-token"
```

For Bash or zsh:

```bash
export ATLASSIAN_EMAIL="you@example.com"
export ATLASSIAN_API_TOKEN="your-api-token"
```

Keep credentials out of source files, command-line arguments, and committed files.

## Usage

Run commands from the repository root. The Atlassian tools print CSV to standard output by default; pass `--output` to write a file.

Fetch Jira Service Management SLA data:

```bash
python tools/fetch_sla.py https://example.atlassian.net SUP-1 SUP-2 --output output/sla.csv
```

Derive Confluence page activity for the last 30 days:

```bash
python tools/confluence_page_events.py https://example.atlassian.net 12345 67890 --window-days 30 --output output/confluence_activity.csv
```

Calculate dashboard metrics from existing exports:

```bash
python tools/dashboard_metrics.py output/tickets.csv output/sla.csv --confluence-csv output/confluence_activity.csv --start 2026-10-01 --end 2026-10-31
```

The dashboard tool expects `tickets.csv` columns `issue_key`, `summary`, `priority`, `status`, `assignee_id`, `created`, `resolved`, and `is_resolved`; `sla.csv` columns `issue_key`, `sla_name`, `goal_ms`, `elapsed_ms`, `breached`, and `ongoing`. The optional Confluence CSV uses `activity_date`, `person_id`, `activity_type`, and `page_id`. Date bounds are inclusive. Per-person totals are context for reporting, not performance scores.

Calculate compound interest (rate is a percentage, and compounding frequency is periods per year):

```bash
python tools/compound_interest.py 15847 7.34 12 8.5833333333
```

## Repository contents

- `tools/` contains the command-line utilities.
- `instructions/` contains task-specific guidance for using the tools.
- `reports/` and `work/` contain supporting examples and project work.
- `PROJECT_IDEAS.md` describes potential future automation workflows; these are ideas, not implemented tools.