// Stats row + Mentor card
function StatsRow() {
  const stats = [
    { n: '32', l: 'Day streak', accent: true },
    { n: '47', l: 'Lessons completed' },
    { n: '12', l: 'Projects shipped' },
    { n: '4.8', l: 'Avg. review score' },
  ];
  return (
    <div className="lms-stats-row">
      {stats.map((s,i)=>(
        <div className={"lms-stat" + (s.accent ? " is-accent" : "")} key={i}>
          <div className="lms-stat__num">{s.n}</div>
          <div className="lms-stat__label">{s.l}</div>
        </div>
      ))}
    </div>
  );
}

function MentorCard() {
  return (
    <div className="lms-card lms-mentor">
      <div className="uv-eyebrow">Your mentor</div>
      <div className="lms-mentor__row">
        <div className="lms-mentor__avatar" style={{background: 'linear-gradient(135deg, #002859, #60C26A)'}}>TA</div>
        <div>
          <div className="lms-mentor__name">Tunde Adebayo</div>
          <div className="uv-caption">Staff Engineer · Paystack · 8 yrs</div>
        </div>
      </div>
      <p className="uv-body-sm" style={{margin:'0 0 16px'}}>
        Next 1:1 — <b>Tuesday, 11:00</b>. Bring questions on your capstone state management.
      </p>
      <div style={{display:'flex', gap:8}}>
        <button className="uv-btn uv-btn--primary uv-btn--sm">Message</button>
        <button className="uv-btn uv-btn--outline uv-btn--sm">Reschedule</button>
      </div>
    </div>
  );
}

window.LmsStatsRow = StatsRow;
window.LmsMentorCard = MentorCard;
