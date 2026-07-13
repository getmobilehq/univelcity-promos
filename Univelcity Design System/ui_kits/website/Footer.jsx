// CTA band + Footer
function CtaBand() {
  return (
    <section className="uv-cta-band">
      <div className="uv-cta-band__inner">
        <h2 className="uv-cta-band__title">Cohort 12 closes in 9 days.</h2>
        <p className="uv-cta-band__sub">Limited seats. Payment plans available.</p>
        <a className="uv-btn uv-btn--accent uv-btn--lg" href="#">Start your application →</a>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="uv-footer">
      <div className="uv-footer__inner">
        <div className="uv-footer__brand">
          <img src="../../assets/logo-shield-green-white.png" alt="Univelcity" className="uv-footer__shield" />
          <div className="uv-footer__formula">A&nbsp;&nbsp;=&nbsp;&nbsp;V&nbsp;&nbsp;/&nbsp;&nbsp;T</div>
          <p className="uv-footer__tagline">Accelerating talent for the technology workforce. Est. 2017.</p>
        </div>
        <div className="uv-footer__cols">
          <div>
            <div className="uv-footer__h">Programs</div>
            <a href="#">Frontend</a><a href="#">Backend</a><a href="#">Cloud</a>
            <a href="#">Data</a><a href="#">Design</a><a href="#">AI</a>
          </div>
          <div>
            <div className="uv-footer__h">Company</div>
            <a href="#">About</a><a href="#">Outcomes</a><a href="#">Careers</a><a href="#">Press</a>
          </div>
          <div>
            <div className="uv-footer__h">Hire</div>
            <a href="#">Talent network</a><a href="#">Partners</a><a href="#">Contact</a>
          </div>
        </div>
      </div>
      <div className="uv-footer__bottom">
        <span>© 2026 Univelcity</span>
        <span>Lagos · remote · global</span>
      </div>
    </footer>
  );
}

window.UvCtaBand = CtaBand;
window.UvFooter = Footer;
