// Editorial photo strip — Black learners 18-26, with a bold GA-style numerical caption.
function PhotoStrip() {
  // Stylized SVG portraits as placeholders. Replace with real photography once available.
  const cards = [
    { name: 'Adaeze, 22', role: 'Frontend · Cohort 09', tone: 'a' },
    { name: 'Tunde, 24',  role: 'Backend · Cohort 10',  tone: 'b' },
    { name: 'Chioma, 19', role: 'Design · Cohort 11',   tone: 'c' },
    { name: 'Femi, 25',   role: 'Cloud · Cohort 11',    tone: 'd' },
  ];
  const tones = {
    a: ['#5C3A1E', '#3F2613'], b: ['#6B4423', '#4A2E18'],
    c: ['#7A4A2A', '#52301B'], d: ['#5A3819', '#3B2310'],
  };
  return (
    <section className="uv-strip">
      <div className="uv-strip__head">
        <div className="uv-eyebrow">Faces of Cohort</div>
        <h2 className="uv-h2">1,840 graduates. <span style={{color:'var(--uv-green-500)'}}>One formula.</span></h2>
      </div>
      <div className="uv-strip__grid">
        {cards.map((c,i) => (
          <figure className="uv-strip__card" key={i}>
            <div className="uv-strip__photo">
              <svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" style={{width:'100%',height:'100%',display:'block'}}>
                <defs>
                  <linearGradient id={"bg"+i} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={i % 2 ? '#002859' : '#60C26A'} stopOpacity="0.18"/>
                    <stop offset="100%" stopColor="#FBFBF8"/>
                  </linearGradient>
                  <linearGradient id={"skin"+i} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tones[c.tone][0]}/>
                    <stop offset="100%" stopColor={tones[c.tone][1]}/>
                  </linearGradient>
                </defs>
                <rect width="200" height="250" fill={"url(#bg"+i+")"}/>
                {/* shoulders */}
                <ellipse cx="100" cy="240" rx="95" ry="50" fill={i % 2 ? '#002859' : '#0E2F12'}/>
                {/* neck */}
                <rect x="86" y="135" width="28" height="40" rx="10" fill={"url(#skin"+i+")"}/>
                {/* head */}
                <ellipse cx="100" cy="115" rx="42" ry="48" fill={"url(#skin"+i+")"}/>
                {/* hair (varies) */}
                {i === 0 && <path d="M58 100 Q60 60 100 58 Q140 60 142 100 Q138 78 100 76 Q62 78 58 100Z" fill="#1A0F08"/>}
                {i === 1 && <path d="M60 95 Q62 70 100 66 Q138 70 140 95 Q132 84 100 84 Q68 84 60 95Z" fill="#0F0805"/>}
                {i === 2 && <ellipse cx="100" cy="78" rx="48" ry="22" fill="#1A0F08"/>}
                {i === 3 && <path d="M62 92 Q66 72 100 70 Q134 72 138 92 Q130 82 100 82 Q70 82 62 92Z" fill="#120804"/>}
                {/* eyes */}
                <circle cx="86" cy="115" r="2.4" fill="#0B0F19"/>
                <circle cx="114" cy="115" r="2.4" fill="#0B0F19"/>
                {/* smile */}
                <path d="M88 132 Q100 138 112 132" stroke="#2A1810" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
              </svg>
              <span className="uv-strip__tag">PLACEHOLDER</span>
            </div>
            <figcaption>
              <div className="uv-strip__name">{c.name}</div>
              <div className="uv-caption">{c.role}</div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
window.UvPhotoStrip = PhotoStrip;
