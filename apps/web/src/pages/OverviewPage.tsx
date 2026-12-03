const metrics = [
  { label: "SLA compliance", note: "JSM measurements" },
  { label: "Tickets created", note: "Selected date range" },
  { label: "Open backlog", note: "Current ticket state" },
];

export default function OverviewPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">DELIVERY OPERATIONS</p>
          <h1>Delivery overview</h1>
          <p className="page-subtitle">
            A clear view of delivery health, once approved data is connected.
          </p>
        </div>
        <span className="date-window">Rolling 90 days</span>
      </section>

      <div className="preview-notice" role="status">
        <span aria-hidden="true" className="notice-mark">
          i
        </span>
        <div>
          <strong>Preview only</strong>
          <p>
            This layout contains no live data or calculations. Dashboard
            metrics will be connected in later feature tasks.
          </p>
        </div>
      </div>

      <section aria-label="Delivery metrics" className="metric-grid">
        {metrics.map((metric, index) => (
          <article className="metric-card" key={metric.label}>
            <div className="metric-card-top">
              <span className={`metric-icon metric-icon-${index + 1}`}>
                <span aria-hidden="true" />
              </span>
              <span className="metric-kebab" aria-hidden="true">
                ...
              </span>
            </div>
            <p className="metric-label">{metric.label}</p>
            <p className="metric-value">—</p>
            <p className="metric-note">{metric.note}</p>
          </article>
        ))}
      </section>

      <section className="overview-lower">
        <article className="content-card trend-card">
          <div className="card-heading">
            <div>
              <h2>Ticket flow</h2>
              <p>Created and resolved over time</p>
            </div>
            <span className="card-menu" aria-hidden="true">
              ...
            </span>
          </div>
          <div className="chart-placeholder">
            <div className="chart-lines" />
            <div className="empty-state">
              <span aria-hidden="true" className="empty-state-icon">
                <span />
                <span />
                <span />
              </span>
              <strong>No data yet</strong>
              <p>Ticket trends will appear here after the API is connected.</p>
            </div>
          </div>
        </article>

        <article className="content-card source-card">
          <div className="card-heading">
            <div>
              <h2>Data sources</h2>
              <p>Connection status</p>
            </div>
          </div>
          <div className="source-row">
            <span aria-hidden="true" className="source-symbol jira-symbol">
              J
            </span>
            <span className="source-name">
              Jira / JSM
              <small>Tickets and SLA data</small>
            </span>
            <span className="source-state">Not connected</span>
          </div>
          <div className="source-row">
            <span aria-hidden="true" className="source-symbol confluence-symbol">
              C
            </span>
            <span className="source-name">
              Confluence
              <small>Page and comment activity</small>
            </span>
            <span className="source-state">Not connected</span>
          </div>
          <div className="source-footer">
            <span aria-hidden="true" className="status-dot muted" />
            Data integrations are not part of this UI task.
          </div>
        </article>
      </section>
    </>
  );
}