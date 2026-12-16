
export default function DashboardLoading() {
  return (
    <div
      className="af-dashboard-loading"
      role="status"
      aria-label="Loading dashboard content"
    >
      <div className="af-skeleton-header">
        <div className="af-skeleton af-skeleton-title" />
        <div className="af-skeleton af-skeleton-subtitle" />
      </div>

      <div className="af-skeleton-banner af-skeleton" />

      <div className="af-skeleton-grid">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="af-skeleton-card"
          >
            <div className="af-skeleton af-skeleton-icon" />
            <div className="af-skeleton af-skeleton-line" />
            <div className="af-skeleton af-skeleton-value" />
          </div>
        ))}
      </div>

      <div className="af-skeleton-table">
        <div className="af-skeleton af-skeleton-table-title" />

        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="af-skeleton af-skeleton-table-row"
          />
        ))}
      </div>
    </div>
  );
}
