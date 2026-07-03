import { Suspense, lazy, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Play, ShieldCheck, ChevronDown } from "lucide-react";

const Hero3D = lazy(() => import("../Hero3D.jsx"));

const headline = ["One", "platform", "for", "the", "entire"];

export default function Hero({ onStart, onSignIn }) {
  const reduce = useReducedMotion();
  const pointer = useRef({ x: 0, y: 0 });

  const onMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -((e.clientY / window.innerHeight) * 2 - 1);
    pointer.current = { x: nx, y: ny };
  };

  return (
    <section id="top" className="lp-section lp-grain" style={{ paddingTop: 150, minHeight: "100dvh", display: "flex", alignItems: "center" }} onMouseMove={reduce ? undefined : onMove}>
      <div className="lp-mesh"><div className="lp-blob-magenta" /></div>
      <div className="lp-gridlines" />

      <div className="lp-wrap lp-fg grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        {/* left — copy */}
        <div>
          <motion.span
            className="lp-pill"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}
          >
            <span className="lp-dot" /> Now managing 5 roles on one system
          </motion.span>

          <h1 className="lp-hero-title" style={{ marginTop: 24 }}>
            {headline.map((w, i) => (
              <motion.span key={i} style={{ display: "inline-block", marginRight: "0.25em" }}
                initial={{ opacity: 0, y: "0.4em" }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>
                {w}
              </motion.span>
            ))}
            <br />
            <motion.span className="lp-grad" style={{ display: "inline-block" }}
              initial={{ opacity: 0, y: "0.4em" }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + headline.length * 0.08, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>
              academic universe.
            </motion.span>
          </h1>

          <motion.p className="lp-hero-sub" style={{ marginTop: 24 }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.6 }}>
            University, College, HOD, Faculty and Student — each with their own command center.
            Real-time attendance, exams, fees, admissions, timetables and more, secured by
            enterprise-grade access control.
          </motion.p>

          <motion.div className="flex flex-wrap items-center gap-3" style={{ marginTop: 32 }}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.6 }}>
            <button onClick={onStart} className="lp-btn lp-btn-primary lp-btn-lg">Get started <ArrowRight size={18} /></button>
            <button onClick={onSignIn} className="lp-btn lp-btn-ghost lp-btn-lg"><Play size={16} /> Explore the demo</button>
          </motion.div>

          <motion.div className="flex items-center gap-2 text-sm" style={{ marginTop: 24, color: "var(--ink-muted)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.6 }}>
            <ShieldCheck size={16} style={{ color: "var(--aurora-lime)" }} /> Backend-enforced RBAC on every request
          </motion.div>
        </div>

        {/* right — 3D orb */}
        <div className="relative" style={{ height: "clamp(320px, 44vw, 540px)" }}>
          {reduce ? (
            <div className="lp-orb-fallback" />
          ) : (
            <Suspense fallback={<div className="lp-orb-fallback" />}>
              <Hero3D pointer={pointer} />
            </Suspense>
          )}
        </div>
      </div>

      {/* scroll cue */}
      {!reduce && (
        <motion.div className="absolute left-1/2 flex flex-col items-center gap-1" style={{ bottom: 28, transform: "translateX(-50%)", color: "var(--ink-dim)" }}
          animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <span style={{ fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "Space Mono" }}>Scroll</span>
          <ChevronDown size={16} />
        </motion.div>
      )}
    </section>
  );
}
