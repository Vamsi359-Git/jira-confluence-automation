# Module 08 Completion Report

## Tracked Files
.gitignore
README.md
calculator.py
csv_to_json.py
main.py
project_spec.md

## Spec Commit History
b793f55 (HEAD -> master) Add technical specification for contributor analytics dashboard

## project_spec.md Contents
# Technical Specification: Contributor Analytics Dashboard

## 1. Overview

| Item | Value |
|---|---|
| Owner | Delivery Manager |
| Team | 10 people |
| Service | Managed Service |
| Sources | Jira Service Management (JSM) Cloud, Confluence Cloud |
| Output | Power BI dashboard fed by CSV files from a Python export script |

### Purpose
Help the Delivery Manager track delivery and SLA performance for the Managed Service, with team activity from Jira and Confluence shown alongside for context.

### Out of scope (first version)
- Linking tickets to knowledge articles.
- Documentation freshness checks.
- Performance scoring or ranking of individuals.
- Backlog ageing, reopened tickets, and time to first response or resolution statistics beyond what the SLA data provides.

## 2. Requirements

### 2.1 Functional

| ID | Requirement |
|---|---|
| F1 | **SLA compliance %:** share of tickets meeting their SLA targets, using JSM SLA data. |
| F2 | **Created vs. resolved and backlog:** ticket volume over time and the current open count. |
| F3 | **Tickets resolved per person:** throughput by team member, shown as context, not a ranking. |
| F4 | **Confluence contributor activity:** pages created, pages edited, and comments per person. |
| F5 | Filter by person, date range, and ticket priority. |
| F6 | Data scoped by a configurable JQL filter. |
| F7 | Team roster defined in a config file. |

### 2.2 Non-functional

| ID | Requirement |
|---|---|
| N1 | Data window: rolling 90 days. Power BI can filter down to 30 days. |
| N2 | Refresh daily on a schedule (Windows Task Scheduler). |
| N3 | Credentials are read from environment variables, never stored in code or config. |
| N4 | The export is idempotent. A re-run overwrites the CSV files with a fresh 90-day window. |
| N5 | The script handles API pagination and rate limiting (HTTP 429 with `Retry-After`). |
| N6 | Exports are limited to the data needed, so no ticket descriptions or page bodies are stored. |

### 2.3 Privacy and audience

- Per-person views are private to the Delivery Manager (restricted Power BI workspace or local file).
- Other stakeholders see team-level aggregates only.
- The dashboard carries a note that activity counts are context, not a performance score.

## 3. Architecture

```mermaid
flowchart LR
    A[Jira / JSM Cloud API] --> C[Python export script]
    B[Confluence Cloud API] --> C
    D[config.yaml: roster, JQL, URLs] --> C
    E[Env vars: email + API token] --> C
    C --> F[CSV files in output/]
    F --> G[Power BI Desktop / Service]
    H[Task Scheduler, daily] --> C
```

## 4. Data Sources and API Calls

All calls use HTTP Basic auth with the Atlassian account email and API token.

### 4.1 Jira / JSM
| Purpose | Endpoint |
|---|---|
| Tickets matching the JQL filter, with a 90-day window | `GET /rest/api/3/search/jql` |
| SLA data per request | `GET /rest/servicedeskapi/request/{issueIdOrKey}/sla` |

Suggested JQL pattern: `<configured filter> AND updated >= -90d`, so closed tickets resolved in the window are included.

### 4.2 Confluence
| Purpose | Endpoint |
|---|---|
| Pages created or modified in the window | `GET /wiki/rest/api/search` with CQL, for example `type=page AND lastmodified >= now("-90d")` |
| Page version history (to attribute edits per person) | `GET /wiki/rest/api/content/{id}/version` |
| Comments | `GET /wiki/rest/api/content/{id}/child/comment` |

Spaces to include are listed in config.

## 5. Output Data Model (CSV)

### `tickets.csv`
| Column | Notes |
|---|---|
| issue_key | Primary key |
| summary | Short text only |
| priority | |
| status | |
| assignee_id | Atlassian account ID |
| created, resolved | ISO 8601 |
| is_resolved | Boolean |

### `sla.csv`
| Column | Notes |
|---|---|
| issue_key | Foreign key to tickets |
| sla_name | For example Time to first response, Time to resolution |
| goal_ms, elapsed_ms | |
| breached | Boolean |
| ongoing | Boolean |

### `confluence_activity.csv`
| Column | Notes |
|---|---|
| activity_date | |
| person_id | |
| activity_type | `page_created`, `page_edited`, `comment` |
| page_id, space_key | |

### `team.csv`
| Column | Notes |
|---|---|
| person_id | Atlassian account ID |
| display_name | |

Power BI relates `tickets`, `sla`, and `confluence_activity` through `issue_key` and `person_id`, and `team` is the person dimension. A date table supports time filtering.

## 6. Configuration

`config.yaml` (no secrets):

```yaml
jira_base_url: https://YOUR-SITE.atlassian.net
confluence_base_url: https://YOUR-SITE.atlassian.net/wiki
jql_filter: 'project = "KEY"'
confluence_spaces: [SPACE1]
window_days: 90
output_dir: output
team:
  - account_id: "..."
    name: "..."
```

Environment variables: `ATLASSIAN_EMAIL`, `ATLASSIAN_API_TOKEN`.

## 7. Power BI Report

| Page | Visuals |
|---|---|
| Delivery overview | SLA compliance % card, created vs. resolved line chart, current backlog card |
| People (private) | Tickets resolved per person bar chart, Confluence activity per person stacked bar |
| Team view (shareable) | Team-level aggregates only, with no per-person visuals |

Slicers: date range, person, priority.

## 8. Delivery Plan

1. Create `config.yaml` and the authentication helper.
2. Build the Jira ticket export with pagination and rate-limit handling.
3. Add the JSM SLA export.
4. Add the Confluence activity export.
5. Write the CSV files and validate them against the data model.
6. Document Power BI import steps and the Task Scheduler setup in a README.
7. Build the Power BI report from the CSV files (done in Power BI Desktop).

## 9. Risks and Open Items

| Item | Detail |
|---|---|
| Jira URL, JQL, spaces, roster | Not yet provided, so placeholders are used in config. |
| JSM SLA API cost | One call per ticket can be slow for large ticket volumes. Mitigation: limit to the 90-day window and cache by ticket. |
| Confluence attribution | Edit counts come from page version history, which means more API calls per page. |
| Account-ID mapping | The roster must use Atlassian account IDs, which are not always visible in the Jira UI. |
| Metric misuse | Per-person counts can mislead. Mitigated by the privacy rules in section 2.3. |
| Power BI file | `.pbix` files cannot be generated from here. The report is built in Power BI Desktop using the CSV outputs. |
| Gateway | Scheduled refresh in the Power BI Service of local CSV files needs a data gateway. A local Power BI Desktop refresh does not. |
