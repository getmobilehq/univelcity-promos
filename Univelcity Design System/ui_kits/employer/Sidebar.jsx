// Employer / hiring portal — sidebar
function EmpSidebar({ active, onNav }) {
  const items = [
    { id: 'pipeline', t: 'Pipeline' },
    { id: 'talent',   t: 'Talent search' },
    { id: 'roles',    t: 'Open roles' },
    { id: 'cohorts',  t: 'Upcoming cohorts' },
    { id: 'reports',  t: 'Reports' },
    { id: 'team',     t: 'Team' },
  ];
  return (
    <aside className="emp-side">
      <div className="emp-side__brand">
        <img src="../../assets/logo-shield-green-white.png" alt=""/>
        <div>
          <div className="emp-side__brand-name">Univelcity</div>
          <div className="emp-side__brand-sub">For employers</div>
        </div>
      </div>
      <nav className="emp-side__nav">
        {items.map(it => (
          <button key={it.id} onClick={()=>onNav(it.id)}
            className={"emp-side__item" + (active === it.id ? " is-active" : "")}>{it.t}</button>
        ))}
      </nav>
      <div className="emp-side__org">
        <div className="emp-side__org-logo">FW</div>
        <div>
          <div className="emp-side__org-name">Flutterwave</div>
          <div className="uv-caption">Hiring partner · Tier 1</div>
        </div>
      </div>
    </aside>
  );
}
window.EmpSidebar = EmpSidebar;
