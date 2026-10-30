# Jira/Confluence Automation Ideas for a Manager

## 1. Weekly Sprint Status Report

**Problem it solves**
Managers spend time each week gathering progress from Jira boards and writing a status update by hand. Updates are inconsistent and often out of date by the time they are shared.

**What it does**
Generates a weekly summary (completed, in progress, blocked, carried over) and publishes it as a Confluence page, or sends it by email or chat.

**Data needed**
- Jira: issues in the active sprint, with status, assignee, story points, labels, and "blocked" flags or links
- Jira: sprint name, start date, end date, and sprint goal
- Jira: status change history, to calculate carry-over and cycle time
- Confluence: a target space and parent page, plus a page template

## 2. Stale and Unassigned Ticket Alerts

**Problem it solves**
Tickets without owners or updates go unnoticed. Work gets stuck, SLAs are missed, and the backlog fills with items nobody is handling.

**What it does**
Runs on a schedule, finds tickets that are unassigned, overdue, or untouched for a set number of days, then comments on them, notifies the assignee or team lead, and sends the manager a digest.

**Data needed**
- Jira: assignee, reporter, priority, status, due date, created date, and last updated date
- Jira: project and component, to route alerts to the right owner
- Configuration: staleness thresholds per priority, and a mapping of teams to notification channels or email addresses

## 3. Confluence Documentation Health Check

**Problem it solves**
Team documentation such as runbooks, project pages, and meeting notes becomes outdated or orphaned. It is not tied to current work, so people stop trusting it.

**What it does**
Scans a Confluence space for pages that have not been edited recently, have no owner, or contain links to closed or missing Jira issues. It then produces a report for the manager and optionally adds a "needs review" label or notifies the page owner.

**Data needed**
- Confluence: page title, space, creator, last modified date, last editor, labels, and parent hierarchy
- Confluence: page content, to extract embedded Jira issue links or macros
- Jira: status of the linked issues, to detect references to closed or deleted work
- Configuration: review-age threshold and the list of spaces to scan
