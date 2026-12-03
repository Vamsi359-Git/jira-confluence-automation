export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE reporting_datasets (
      id uuid PRIMARY KEY,
      reporting_window_start date NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      published_at timestamptz
    );

    CREATE TABLE active_reporting_dataset (
      singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
      dataset_id uuid NOT NULL UNIQUE
        REFERENCES reporting_datasets(id) ON DELETE RESTRICT
    );

    CREATE TABLE refresh_attempts (
      id uuid PRIMARY KEY,
      trigger_type text NOT NULL CHECK (trigger_type IN ('scheduled', 'manual')),
      status text NOT NULL CHECK (status IN ('running', 'succeeded', 'failed', 'skipped')),
      started_at timestamptz NOT NULL,
      completed_at timestamptz,
      dataset_id uuid REFERENCES reporting_datasets(id) ON DELETE SET NULL,
      failure_code text,
      unmapped_author_count integer NOT NULL DEFAULT 0 CHECK (unmapped_author_count >= 0),
      CHECK (
        (status = 'running' AND completed_at IS NULL)
        OR (status <> 'running' AND completed_at IS NOT NULL)
      ),
      CHECK ((status = 'failed') = (failure_code IS NOT NULL))
    );

    CREATE INDEX refresh_attempts_started_at_idx ON refresh_attempts(started_at);

    CREATE TABLE team_members (
      dataset_id uuid NOT NULL REFERENCES reporting_datasets(id) ON DELETE CASCADE,
      account_id text NOT NULL CHECK (length(account_id) > 0),
      display_name text NOT NULL CHECK (length(trim(display_name)) > 0),
      effective_from date NOT NULL,
      effective_to date,
      is_member boolean NOT NULL,
      PRIMARY KEY (dataset_id, account_id, effective_from),
      CHECK (effective_to IS NULL OR effective_to > effective_from)
    );

    CREATE INDEX team_members_effective_lookup_idx
      ON team_members(dataset_id, account_id, effective_from, effective_to);

    CREATE TABLE tickets (
      dataset_id uuid NOT NULL REFERENCES reporting_datasets(id) ON DELETE CASCADE,
      issue_key text NOT NULL CHECK (length(issue_key) > 0),
      priority text,
      status text NOT NULL,
      current_assignee_account_id text,
      resolution_assignee_account_id text,
      created_at timestamptz NOT NULL,
      resolution_at timestamptz,
      is_resolved boolean NOT NULL,
      is_current_backlog boolean NOT NULL DEFAULT false,
      PRIMARY KEY (dataset_id, issue_key),
      CHECK (NOT is_resolved OR resolution_at IS NOT NULL),
      CHECK (NOT is_current_backlog OR NOT is_resolved)
    );

    CREATE INDEX tickets_created_filter_idx
      ON tickets(dataset_id, created_at, priority);
    CREATE INDEX tickets_resolution_filter_idx
      ON tickets(dataset_id, resolution_at, priority)
      WHERE resolution_at IS NOT NULL;
    CREATE INDEX tickets_backlog_filter_idx
      ON tickets(dataset_id, priority)
      WHERE is_current_backlog;
    CREATE INDEX tickets_resolution_assignee_idx
      ON tickets(dataset_id, resolution_assignee_account_id, resolution_at);

    CREATE TABLE sla_measurements (
      dataset_id uuid NOT NULL,
      issue_key text NOT NULL,
      sla_name text NOT NULL CHECK (length(sla_name) > 0),
      goal_duration_ms bigint CHECK (goal_duration_ms >= 0),
      elapsed_duration_ms bigint CHECK (elapsed_duration_ms >= 0),
      breached boolean,
      ongoing boolean,
      is_complete boolean NOT NULL,
      PRIMARY KEY (dataset_id, issue_key, sla_name),
      FOREIGN KEY (dataset_id, issue_key)
        REFERENCES tickets(dataset_id, issue_key) ON DELETE CASCADE,
      CHECK (
        is_complete = (
          goal_duration_ms IS NOT NULL
          AND elapsed_duration_ms IS NOT NULL
          AND breached IS NOT NULL
          AND ongoing IS NOT NULL
        )
      )
    );

    CREATE TABLE confluence_activity (
      dataset_id uuid NOT NULL,
      event_key text NOT NULL CHECK (length(event_key) > 0),
      activity_at timestamptz NOT NULL,
      person_account_id text NOT NULL,
      roster_effective_from date NOT NULL,
      activity_type text NOT NULL
        CHECK (activity_type IN ('page_created', 'page_edited', 'comment')),
      page_id text NOT NULL CHECK (length(page_id) > 0),
      space_key text NOT NULL CHECK (length(space_key) > 0),
      PRIMARY KEY (dataset_id, event_key),
      FOREIGN KEY (dataset_id, person_account_id, roster_effective_from)
        REFERENCES team_members(dataset_id, account_id, effective_from)
        ON DELETE CASCADE
    );

    CREATE INDEX confluence_activity_date_type_idx
      ON confluence_activity(dataset_id, activity_at, activity_type);
    CREATE INDEX confluence_activity_person_date_idx
      ON confluence_activity(dataset_id, person_account_id, activity_at);
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP TABLE confluence_activity;
    DROP TABLE sla_measurements;
    DROP TABLE tickets;
    DROP TABLE team_members;
    DROP TABLE refresh_attempts;
    DROP TABLE active_reporting_dataset;
    DROP TABLE reporting_datasets;
  `);
};
