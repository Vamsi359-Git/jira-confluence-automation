const placeholders = [
  { label: "Ticket resolutions", value: "—" },
  { label: "Page contributions", value: "—" },
  { label: "Comments", value: "—" },
];

export default function PeoplePage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">RESTRICTED VIEW</p>
          <h1>Private people view</h1>
          <p className="page-subtitle">
            Individual activity is intended for operational context, not
            performance scoring.
          </p>
        </div>
        <span className="view-badge">Layout preview</span>
      </section>

      <div className="warning-notice" role="note">
        <strong>Not access-protected</strong>
        <p>
          This is a UI placeholder. SSO and server-side authorization are not
          implemented yet; do not enter or display real person-level data.
        </p>
      </div>

      <section aria-label="People metrics placeholders" className="metric-grid">
        {placeholders.map((item) => (
          <article className="metric-card" key={item.label}>
            <p className="metric-label">{item.label}</p>
            <p className="metric-value">{item.value}</p>
            <p className="metric-note">Waiting for approved data</p>
          </article>
        ))}
      </section>

      <article className="content-card people-empty">
        <div aria-hidden="true" className="empty-state-icon people-empty-icon">
          <span />
          <span />
          <span />
        </div>
        <h2>People data will appear here</h2>
        <p>
          The private metrics and their access controls will be delivered in a
          later feature slice.
        </p>
      </article>
    </>
  );
}