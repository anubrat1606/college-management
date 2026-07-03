import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import Reveal from "./Reveal.jsx";

const STATS = [
  { to: 5, label: "Distinct roles", suffix: "" },
  { to: 4300, label: "Attendance records", suffix: "+" },
  { to: 12, label: "Feature modules", suffix: "" },
  { to: 100, label: "Backend-guarded routes", suffix: "%" },
];

function Counter({ to, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf, start;
    const dur = 1400;
    const tick = (t) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{n.toLocaleString()}{suffix}</span>;
}

export default function Stats() {
  return (
    <section id="stats" className="lp-section">
      <div className="lp-wrap">
        <Reveal>
          <div className="lp-glass grid gap-8 p-10 sm:grid-cols-2 lg:grid-cols-4" style={{ borderRadius: 28 }}>
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="lp-stat-num lp-grad"><Counter to={s.to} suffix={s.suffix} /></p>
                <p style={{ marginTop: 8, color: "var(--ink-muted)", fontSize: "0.95rem" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
