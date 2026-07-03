import { motion, useReducedMotion } from "motion/react";
import Reveal from "./Reveal.jsx";
import { LayoutDashboard, Building2, BarChart3, Wallet, Bell } from "lucide-react";

const BARS = [62, 78, 55, 90, 71, 84, 68];
const KPIS = [["Colleges", "5"], ["Departments", "15"], ["Faculty", "45"], ["Students", "90"]];

export default function Preview() {
  const reduce = useReducedMotion();
  const tilt = (e, el) => {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
    el.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };
  const reset = (el) => { el.style.transform = "perspective(1200px) rotateX(0) rotateY(0)"; };

  return (
    <section id="preview" className="lp-section">
      <div className="lp-wrap">
        <Reveal>
          <p className="lp-eyebrow" style={{ textAlign: "center" }}>See it in motion</p>
          <h2 style={{ fontSize: "clamp(2rem,5vw,3.4rem)", textAlign: "center", margin: "14px auto 0", maxWidth: "18ch" }}>
            A dashboard that feels <span className="lp-grad">effortless</span>.
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div
            className="lp-glass"
            style={{ marginTop: 48, padding: 0, borderRadius: 20, overflow: "hidden", transition: "transform 0.3s ease-out", willChange: "transform" }}
            onMouseMove={(e) => tilt(e, e.currentTarget)}
            onMouseLeave={(e) => reset(e.currentTarget)}
          >
            {/* browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid var(--glass-stroke)", background: "rgba(255,255,255,0.02)" }}>
              <span className="h-3 w-3 rounded-full" style={{ background: "#ff5f57" }} />
              <span className="h-3 w-3 rounded-full" style={{ background: "#febc2e" }} />
              <span className="h-3 w-3 rounded-full" style={{ background: "#28c840" }} />
              <span className="ml-3 rounded-md px-3 py-1 text-xs" style={{ background: "rgba(255,255,255,0.05)", color: "var(--ink-dim)", fontFamily: "Space Mono" }}>campusos.app/university</span>
            </div>

            {/* mock app */}
            <div className="grid" style={{ gridTemplateColumns: "180px 1fr", minHeight: 360 }}>
              {/* sidebar */}
              <div className="hidden sm:block p-4" style={{ borderRight: "1px solid var(--glass-stroke)", background: "rgba(255,255,255,0.015)" }}>
                {[["Dashboard", LayoutDashboard, true], ["Colleges", Building2], ["Analytics", BarChart3], ["Finance", Wallet], ["Notices", Bell]].map(([label, Icon, on]) => (
                  <div key={label} className="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
                    style={{ background: on ? "rgba(124,92,255,0.16)" : "transparent", color: on ? "#c4b5fd" : "var(--ink-dim)" }}>
                    <Icon size={16} /> {label}
                  </div>
                ))}
              </div>

              {/* content */}
              <div className="p-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" style={{ marginBottom: 20 }}>
                  {KPIS.map(([label, val], i) => (
                    <motion.div key={label} className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--glass-stroke)" }}
                      initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                      <p style={{ fontSize: "0.68rem", color: "var(--ink-dim)" }}>{label}</p>
                      <p style={{ fontFamily: "Clash Display", fontSize: "1.6rem", fontWeight: 600 }}>{val}</p>
                    </motion.div>
                  ))}
                </div>
                {/* mock bar chart */}
                <div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--glass-stroke)" }}>
                  <p style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginBottom: 14 }}>Enrolment by college</p>
                  <div className="flex items-end gap-3" style={{ height: 140 }}>
                    {BARS.map((h, i) => (
                      <motion.div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: "6px 6px 0 0", background: "var(--aurora-gradient)", transformOrigin: "bottom" }}
                        initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }}
                        transition={{ delay: 0.2 + i * 0.06, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
