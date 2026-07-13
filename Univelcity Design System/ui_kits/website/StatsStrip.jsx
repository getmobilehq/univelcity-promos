// Stats strip
function StatsStrip() {
  const stats = [
    { num: '92%',   label: 'Placement rate' },
    { num: '1,840', label: 'Graduates · 2025' },
    { num: '11 wks', label: 'Avg. time to hire' },
    { num: '6',     label: 'Tracks live' },
  ];
  return (
    <section className="uv-stats">
      <div className="uv-stats__inner">
        {stats.map((s, i) => (
          <div className="uv-stats__item" key={i}>
            <div className="uv-stats__num">{s.num}</div>
            <div className="uv-stats__label">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

window.UvStatsStrip = StatsStrip;
