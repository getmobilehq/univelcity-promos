// Header band — bold GA-style
function EmpHeader() {
  return (
    <header className="emp-head">
      <div>
        <div className="uv-eyebrow">Pipeline · Q2 2026</div>
        <h1 className="emp-head__title">Hire from Cohort 12.</h1>
        <p className="emp-head__sub">240 candidates graduating in 5 weeks. Filter, shortlist, and book interviews — without the agencies.</p>
      </div>
      <div className="emp-head__ctas">
        <button className="uv-btn uv-btn--ghost">Export CSV</button>
        <button className="uv-btn uv-btn--primary">Post a role</button>
      </div>
    </header>
  );
}
window.EmpHeader = EmpHeader;
