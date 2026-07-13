// Univelcity website UI kit — Header
const { useState } = React;

function Header({ onNav }) {
  const [open, setOpen] = useState(false);
  const navItems = ['Tracks', 'For employers', 'Outcomes', 'About'];
  return (
    <header className="uv-header">
      <a className="uv-header__brand" href="#" onClick={(e)=>{e.preventDefault();onNav&&onNav('home');}}>
        <img src="../../assets/logo-wordmark-bicolor.png" alt="Univelcity" />
      </a>
      <nav className="uv-header__nav">
        {navItems.map(item => (
          <a key={item} href="#" className="uv-header__link"
             onClick={(e)=>{e.preventDefault();onNav&&onNav(item);}}>{item}</a>
        ))}
      </nav>
      <div className="uv-header__cta">
        <a href="#" className="uv-btn uv-btn--ghost uv-btn--sm">Sign in</a>
        <a href="#" className="uv-btn uv-btn--primary uv-btn--sm">Apply now</a>
      </div>
    </header>
  );
}

window.UvHeader = Header;
