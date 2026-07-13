// LMS Sidebar
function Sidebar({ active, onNav }) {
  const items = [
    { id: 'dashboard', t: 'Dashboard', icon: 'home' },
    { id: 'track',     t: 'My track',  icon: 'compass' },
    { id: 'studio',    t: 'Studio',    icon: 'layers' },
    { id: 'mentor',    t: 'Mentor',    icon: 'user' },
    { id: 'jobs',      t: 'Jobs',      icon: 'briefcase' },
    { id: 'community', t: 'Community', icon: 'users' },
  ];
  const icons = {
    home: <path d="M3 12l9-9 9 9M5 10v10h14V10"/>,
    compass: <><circle cx="12" cy="12" r="9"/><polygon points="16,8 14,14 8,16 10,10" fill="currentColor" stroke="none"/></>,
    layers: <><path d="M12 2 2 7l10 5 10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2"/></>,
    users: <><circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="10" r="2.5"/><path d="M3 19c0-3 2.5-5 6-5s6 2 6 5M14 19c0-2 1.5-4 4-4s4 1.5 4 4"/></>,
  };
  return (
    <aside className="lms-side">
      <div className="lms-side__brand">
        <img src="../../assets/logo-shield-green-white.png" alt="" />
        <span>Univelcity</span>
      </div>
      <nav className="lms-side__nav">
        {items.map(it => (
          <button key={it.id}
            className={"lms-side__item" + (active === it.id ? " is-active" : "")}
            onClick={()=>onNav(it.id)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icons[it.icon]}</svg>
            <span>{it.t}</span>
          </button>
        ))}
      </nav>
      <div className="lms-side__foot">
        <div className="lms-side__formula">A&nbsp;=&nbsp;V&nbsp;/&nbsp;T</div>
        <div className="lms-side__cohort">Cohort 12 · Frontend</div>
      </div>
    </aside>
  );
}
window.LmsSidebar = Sidebar;
