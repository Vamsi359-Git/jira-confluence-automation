const placeholders = [
  { label: "Team SLA compliance", value: "—" },
  { label: "Tickets resolved", value: "—" },
  { label: "Team activity", value: "—" },
];

export default function TeamPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">TEAM SUMMARY</p>
          <h1>Team snapshot</h1>
          <p className="page-subtitle">
            Aggregate delivery context for authenticated organization users.
          </p>
        </div>
        <span className="view-badge">Layout preview</span>
      </section>

      <div className="preview-notice" role="status">
        <span aria-hidden="true" className="notice-mark">
          i
        </span>
        <div>
          <strong>Aggregate view placeholder</strong>
          <p>
            The team API and privacy controls are not implemented yet. No
            individual-level data is shown in this preview.
          </p>
        </div>
      </div>

      <section aria-label="Team metrics placeholders" className="metric-grid">
        {placeholders.map((item) => (
          <article className="metric-card" key={item.label}>
            <p className="metric-label">{item.label}</p>
            <p className="metric-value">{item.value}</p>
            <p className="metric-note">Waiting for approved data</p>
          </article>
        ))}
      </section>

      <article className="content-card team-empty">
        <div aria-hidden="true" className="team-empty-graphic">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <h2>No team data yet</h2>
        <p>
          Approved team-level aggregates will appear here when the feature API
          is ready.
        </p>
      </article>
    </>
  );
}