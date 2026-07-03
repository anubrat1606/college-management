const NAMES = [
  "Kalinga State University", "Trident College", "Silicon Institute",
  "Coastal School", "Highland College", "Meridian University", "Northgate Institute",
];

export default function Marquee() {
  const row = [...NAMES, ...NAMES];
  return (
    <section className="lp-section" style={{ paddingTop: 40, paddingBottom: 40 }}>
      <div className="lp-wrap">
        <p className="lp-eyebrow" style={{ textAlign: "center", marginBottom: 28 }}>Built for institutions of every size</p>
        <div className="lp-marquee-mask overflow-hidden">
          <div className="lp-marquee">
            {row.map((n, i) => (
              <span key={i} className="lp-uni">{n}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
