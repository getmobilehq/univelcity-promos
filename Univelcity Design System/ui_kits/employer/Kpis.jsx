// KPI tiles
function EmpKpis() {
  const k = [
    { n: '240', l: 'Graduates available', d: '+22% vs Cohort 11', accent: true },
    { n: '18',  l: 'Active roles' },
    { n: '11',  l: 'In final interview' },
    { n: '4',   l: 'Offers extended' },
  ];
  return (
    <div className="emp-kpis">
      {k.map((it,i)=>(
        <div className={"emp-kpi" + (it.accent ? " is-accent" : "")} key={i}>
          <div className="emp-kpi__num">{it.n}</div>
          <div className="emp-kpi__lbl">{it.l}</div>
          {it.d && <div className="emp-kpi__delta">▲ {it.d}</div>}
        </div>
      ))}
    </div>
  );
}
window.EmpKpis = EmpKpis;
