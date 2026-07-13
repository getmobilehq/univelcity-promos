// Tracks grid — list of cohort tracks
function Tracks() {
  const tracks = [
    { title: 'Frontend Engineering', dur: '14 weeks', tags: ['React', 'TypeScript', 'Design systems'], featured: true, status: 'Open',     price: '₦450,000' },
    { title: 'Backend Engineering', dur: '14 weeks', tags: ['Node', 'Postgres', 'APIs'], status: 'Open',                                  price: '₦450,000' },
    { title: 'Cloud & DevOps',      dur: '12 weeks', tags: ['AWS', 'Docker', 'CI/CD'], status: 'Open',                                    price: '₦520,000' },
    { title: 'Data Engineering',    dur: '14 weeks', tags: ['SQL', 'Spark', 'Airflow'], status: '3 seats',                                price: '₦520,000' },
    { title: 'Product Design',      dur: '12 weeks', tags: ['Figma', 'Research', 'Systems'], status: 'Open',                              price: '₦380,000' },
    { title: 'AI Engineering',      dur: '10 weeks', tags: ['LLMs', 'RAG', 'Eval'], status: 'Waitlist',                                   price: '₦620,000' },
  ];
  return (
    <section className="uv-tracks">
      <div className="uv-tracks__head">
        <div className="uv-eyebrow">Tracks</div>
        <h2 className="uv-h2">Pick the path that lands the role.</h2>
        <p className="uv-lead">Six accelerated programs, taught by working engineers and designers. All cohorts graduate to a hiring partner network.</p>
      </div>
      <div className="uv-tracks__grid">
        {tracks.map((t, i) => (
          <article className={"uv-track-card" + (t.featured ? " uv-track-card--featured" : "")} key={i}>
            <div className="uv-track-card__meta">
              <span className={"uv-pill " + (t.status === 'Open' ? "uv-pill--green" : t.status === 'Waitlist' ? "uv-pill--neutral" : "uv-pill--warn")}>● {t.status}</span>
              <span className="uv-pill">{t.dur}</span>
            </div>
            <h3 className="uv-track-card__title">{t.title}</h3>
            <div className="uv-track-card__tags">
              {t.tags.map(tag => <span key={tag} className="uv-tag">{tag}</span>)}
            </div>
            <div className="uv-track-card__foot">
              <span className="uv-track-card__price">{t.price} <small>· payment plans</small></span>
              <button className="uv-track-card__arrow" aria-label="View track">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

window.UvTracks = Tracks;
