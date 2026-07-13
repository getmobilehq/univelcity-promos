// LMS Topbar
function Topbar() {
  return (
    <header className="lms-top">
      <div className="lms-top__hello">
        <div className="uv-eyebrow">Friday · 2 May 2026</div>
        <h1 className="lms-top__title">Welcome back, Adaeze.</h1>
      </div>
      <div className="lms-top__right">
        <button className="lms-top__icon" aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        </button>
        <button className="lms-top__icon" aria-label="Notifications">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
          <span className="lms-top__dot"/>
        </button>
        <div className="lms-top__avatar">AO</div>
      </div>
    </header>
  );
}
window.LmsTopbar = Topbar;
