// Talent table
function EmpTalent() {
  const rows = [
    { n: 'Adaeze O.',   age: 22, track: 'Frontend', loc: 'Lagos', score: 96, status: 'Top match', tone: 'green' },
    { n: 'Tunde A.',    age: 24, track: 'Backend',  loc: 'Abuja', score: 91, status: 'Top match', tone: 'green' },
    { n: 'Chioma E.',   age: 19, track: 'Design',   loc: 'Lagos', score: 88, status: 'New', tone: 'navy' },
    { n: 'Femi B.',     age: 25, track: 'Cloud',    loc: 'Remote', score: 87, status: 'Interviewing', tone: 'warn' },
    { n: 'Ngozi K.',    age: 23, track: 'Data',     loc: 'Lagos', score: 84, status: 'Saved', tone: 'neutral' },
    { n: 'Olumide R.',  age: 21, track: 'AI',       loc: 'Remote', score: 82, status: 'New', tone: 'navy' },
  ];
  return (
    <section className="emp-card">
      <div className="emp-card__head">
        <div>
          <h3 className="uv-h5" style={{margin:0}}>Top matches for Senior Frontend Engineer</h3>
          <div className="uv-caption" style={{marginTop:4}}>Auto-ranked by your role brief · 240 candidates</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          <button className="uv-btn uv-btn--ghost uv-btn--sm">All filters</button>
          <button className="uv-btn uv-btn--outline uv-btn--sm">Save view</button>
        </div>
      </div>
      <div className="emp-table">
        <div className="emp-table__head">
          <span>Candidate</span><span>Track</span><span>Location</span><span>Match</span><span>Status</span><span></span>
        </div>
        {rows.map((r,i)=>(
          <div className="emp-table__row" key={i}>
            <div className="emp-table__name">
              <div className="emp-table__avatar" style={{background: i%2 ? 'linear-gradient(135deg,#60C26A,#002859)' : 'linear-gradient(135deg,#002859,#60C26A)'}}>{r.n.split(' ').map(p=>p[0]).join('')}</div>
              <div>
                <div style={{fontFamily:'var(--font-sans)',fontWeight:600,fontSize:14,color:'var(--fg-1)'}}>{r.n}</div>
                <div className="uv-caption">{r.age} · Cohort 12</div>
              </div>
            </div>
            <div className="emp-table__cell">{r.track}</div>
            <div className="emp-table__cell">{r.loc}</div>
            <div className="emp-table__match">
              <div className="emp-table__bar"><i style={{width: r.score + '%'}}/></div>
              <span>{r.score}</span>
            </div>
            <div><span className={"uv-pill uv-pill--" + (r.tone === 'green' ? 'green' : r.tone === 'warn' ? 'warn' : r.tone === 'neutral' ? 'neutral' : '')}>● {r.status}</span></div>
            <div style={{textAlign:'right'}}>
              <button className="uv-btn uv-btn--primary uv-btn--sm">Book interview</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
window.EmpTalent = EmpTalent;
