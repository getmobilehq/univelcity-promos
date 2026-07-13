// How it works — 3 steps
function HowItWorks() {
  const steps = [
    { n: '01', t: 'Apply', d: 'Pick a track. Tell us your goal. We screen for fit, not perfection.' },
    { n: '02', t: 'Build', d: 'Daily studio with mentors. Weekly code review with a working engineer.' },
    { n: '03', t: 'Land',  d: 'Graduate to our hiring partner network. Most land within 11 weeks.' },
  ];
  return (
    <section className="uv-how">
      <div className="uv-how__inner">
        <div className="uv-eyebrow">How it works</div>
        <h2 className="uv-h2">Three steps. No fluff.</h2>
        <div className="uv-how__grid">
          {steps.map(s => (
            <div className="uv-how__step" key={s.n}>
              <div className="uv-how__num">{s.n}</div>
              <h3 className="uv-h4">{s.t}</h3>
              <p className="uv-body-sm">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

window.UvHowItWorks = HowItWorks;
