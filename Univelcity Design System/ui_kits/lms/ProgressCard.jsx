// Progress card — main hero of the dashboard
function ProgressCard() {
  const week = 9, total = 14;
  const pct = Math.round((week/total)*100);
  return (
    <section className="lms-progress">
      <div className="lms-progress__bg" aria-hidden="true"/>
      <div className="lms-progress__inner">
        <div className="uv-eyebrow" style={{color: 'var(--uv-green-300)'}}>Frontend Engineering · Cohort 12</div>
        <h2 className="lms-progress__title">You're {pct}% of the way through.</h2>
        <p className="lms-progress__sub">Five weeks to your capstone showcase. Keep the cadence.</p>
        <div className="lms-progress__bar">
          <div className="lms-progress__bar-fill" style={{width: pct + '%'}}/>
        </div>
        <div className="lms-progress__weeks">
          {Array.from({length: total}).map((_, i) => (
            <div key={i} className={"lms-progress__tick" + (i < week ? " is-done" : "") + (i === week-1 ? " is-now" : "")}>
              <span>{i+1}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
window.LmsProgressCard = ProgressCard;
