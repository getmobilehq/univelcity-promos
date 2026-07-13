// Hero — GA-inspired editorial split with placeholder photo
function Hero() {
  return (
    <section className="uv-hero">
      <div className="uv-hero__pattern" aria-hidden="true"></div>
      <div className="uv-hero__inner">
        <div className="uv-hero__copy">
          <div className="uv-eyebrow uv-hero__eyebrow">Cohort 12 · open · 9 days left</div>
          <h1 className="uv-hero__title">
            Accelerate into a<br/>
            <span className="uv-hero__title-accent">tech career.</span>
          </h1>
          <p className="uv-hero__sub">
            Pick a track. Build with mentors. Graduate hire‑ready in months, not years.
          </p>
          <div className="uv-hero__ctas">
            <a className="uv-btn uv-btn--accent uv-btn--lg" href="#">Start your application →</a>
            <a className="uv-btn uv-btn--ghost-light uv-btn--lg" href="#">See tracks</a>
          </div>
          <div className="uv-hero__formula">A&nbsp;&nbsp;=&nbsp;&nbsp;V&nbsp;&nbsp;/&nbsp;&nbsp;T</div>
        </div>
        <div className="uv-hero__media" role="img" aria-label="Placeholder · young Black learner working at laptop">
          <div className="uv-hero__media-frame">
            <svg className="uv-hero__media-svg" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id="heroBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#002859"/>
                  <stop offset="60%" stopColor="#0a3d6b"/>
                  <stop offset="100%" stopColor="#60C26A"/>
                </linearGradient>
                <linearGradient id="heroSkin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5C3A1E"/>
                  <stop offset="100%" stopColor="#3F2613"/>
                </linearGradient>
                <linearGradient id="heroLaptop" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1a1a1a"/>
                  <stop offset="100%" stopColor="#0a0a0a"/>
                </linearGradient>
              </defs>
              <rect width="400" height="520" fill="url(#heroBg)"/>
              {/* code grid texture */}
              <g opacity="0.08" stroke="#60C26A" strokeWidth="0.5">
                {Array.from({length: 12}).map((_, i) => (
                  <line key={i} x1={i * 35} y1="0" x2={i * 35} y2="520"/>
                ))}
              </g>
              {/* desk surface */}
              <rect x="0" y="430" width="400" height="90" fill="#0B0F19" opacity="0.6"/>
              {/* laptop */}
              <rect x="120" y="380" width="160" height="60" rx="3" fill="url(#heroLaptop)"/>
              <rect x="125" y="385" width="150" height="50" rx="2" fill="#60C26A" opacity="0.4"/>
              <rect x="100" y="438" width="200" height="6" rx="2" fill="#222"/>
              {/* code blocks on laptop screen */}
              <rect x="130" y="392" width="40" height="3" fill="#FBFBF8" opacity="0.7"/>
              <rect x="130" y="400" width="60" height="3" fill="#FBFBF8" opacity="0.5"/>
              <rect x="135" y="408" width="50" height="3" fill="#FBFBF8" opacity="0.5"/>
              <rect x="130" y="416" width="70" height="3" fill="#FBFBF8" opacity="0.6"/>
              {/* shoulders / shirt */}
              <ellipse cx="200" cy="500" rx="160" ry="80" fill="#0E2F12"/>
              <rect x="160" y="420" width="80" height="80" fill="#0E2F12"/>
              {/* neck */}
              <rect x="186" y="320" width="28" height="40" rx="10" fill="url(#heroSkin)"/>
              {/* head */}
              <ellipse cx="200" cy="290" rx="58" ry="68" fill="url(#heroSkin)"/>
              {/* hair — short cropped */}
              <path d="M142 270 Q146 218 200 214 Q254 218 258 270 Q248 240 200 238 Q152 240 142 270Z" fill="#1A0F08"/>
              {/* ear hint */}
              <ellipse cx="142" cy="295" rx="5" ry="9" fill="#3F2613"/>
              {/* eyes */}
              <ellipse cx="180" cy="295" rx="3" ry="2" fill="#0B0F19"/>
              <ellipse cx="220" cy="295" rx="3" ry="2" fill="#0B0F19"/>
              {/* eyebrows */}
              <path d="M172 286 Q180 283 188 286" stroke="#0B0F19" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
              <path d="M212 286 Q220 283 228 286" stroke="#0B0F19" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
              {/* nose */}
              <path d="M200 300 Q197 314 200 320 Q203 314 200 300" fill="#3F2613" opacity="0.4"/>
              {/* smile — focused */}
              <path d="M186 326 Q200 332 214 326" stroke="#2A1810" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
              {/* glow on laptop reflecting on face */}
              <ellipse cx="200" cy="340" rx="80" ry="20" fill="#60C26A" opacity="0.06"/>
            </svg>
            <div className="uv-hero__media-tag">PLACEHOLDER&nbsp;·&nbsp;LEARNER&nbsp;PHOTO</div>
            <div className="uv-hero__media-stat">
              <div className="uv-hero__media-stat-num">14</div>
              <div className="uv-hero__media-stat-lbl">weeks to ship</div>
            </div>
          </div>
        </div>
      </div>
      <div className="uv-hero__ticker" aria-hidden="true">
        <span>● COHORT 12 OPEN</span>
        <span>● A = V / T</span>
        <span>● ACCELERATE</span>
        <span>● HIRE-READY IN 14 WEEKS</span>
        <span>● A = V / T</span>
        <span>● COHORT 12 OPEN</span>
        <span>● A = V / T</span>
      </div>
    </section>
  );
}

window.UvHero = Hero;
