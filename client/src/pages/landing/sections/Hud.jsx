const SECTIONS = ["INTRO", "ROLES", "CAPABILITIES", "SCALE", "START"];

export default function Hud({ progress = 0, onEnter }) {
  const idx = Math.min(SECTIONS.length - 1, Math.round(progress * (SECTIONS.length - 1)));
  const pct = Math.round(progress * 100);

  return (
    <div className="lp-hud">
      {/* top bar */}
      <div className="lp-hud-bar">
        <a href="#" className="lp-logo pe" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }}>
          <span className="sq" style={{ fontFamily: "Clash Display", fontWeight: 700, fontSize: 14 }}>C</span>
          <b>CAMPUS<span className="acid">OS</span></b>
        </a>
        <div className="flex items-center gap-6">
          <span className="lp-tag hidden sm:block">{String(idx + 1).padStart(2, "0")} / {String(SECTIONS.length).padStart(2, "0")} · {SECTIONS[idx]}</span>
          <button onClick={onEnter} className="lp-btn lp-btn-solid lp-btn-sm pe">Sign in</button>
        </div>
      </div>

      {/* corner ticks */}
      <span className="lp-corner tl" /><span className="lp-corner tr" />
      <span className="lp-corner bl" /><span className="lp-corner br" />

      {/* progress rail */}
      <div className="lp-rail">
        <div className="lp-rail-fill" style={{ width: `${pct}%` }} />
        <div className="lp-rail-ticks">{SECTIONS.map((_, i) => <span key={i} />)}</div>
      </div>

      {/* bottom readout */}
      <div className="lp-hud-readout">
        <span className="lp-tag">LAT 20.29°N · LON 85.82°E</span>
        <span className="lp-tag mono acid">{String(pct).padStart(3, "0")}%</span>
        <span className="lp-tag hidden sm:block">SYSTEM ONLINE ●</span>
      </div>
    </div>
  );
}
