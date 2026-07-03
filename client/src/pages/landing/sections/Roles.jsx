import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Building2, Layers, GraduationCap, BookOpen, User, Check } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ROLES = [
  { key: "University", icon: Building2, tag: "Super-admin", line: "Oversee every college from one control tower.",
    kpis: [["Colleges", "5"], ["Students", "90"], ["Faculty", "45"]],
    caps: ["System-wide KPIs & analytics", "Create & manage colleges", "Finance and admissions oversight", "Global activity feed"] },
  { key: "College", icon: Layers, tag: "Principal", line: "Run your campus — departments, people, money.",
    kpis: [["Departments", "3"], ["Students", "18"], ["Collected", "₹4.05L"]],
    caps: ["Manage departments & HODs", "Faculty & student rosters", "Fee collection dashboards", "Admissions review queue", "Library catalog"] },
  { key: "HOD", icon: GraduationCap, tag: "Head of Dept", line: "Lead your department end to end.",
    kpis: [["Courses", "5"], ["Faculty", "3"], ["Avg att.", "78%"]],
    caps: ["Schedule exams & edit grades", "Timetable builder w/ conflict detection", "Approve leave requests", "Department notices"] },
  { key: "Faculty", icon: BookOpen, tag: "Teacher", line: "Teach without the busywork.",
    kpis: [["My courses", "2"], ["Students", "6"], ["Classes", "24"]],
    caps: ["Take live attendance", "Enter exam marks", "Create & grade assignments", "My weekly timetable"] },
  { key: "Student", icon: User, tag: "Learner", line: "Your whole academic life, in your pocket.",
    kpis: [["CGPA", "8.0"], ["Attendance", "71%"], ["Credits", "12"]],
    caps: ["Attendance, results & PDF marksheet", "Pay fees + download receipts", "Submit assignments", "Borrow library books", "Timetable & notices"] },
];

const TINT = ["#7c5cff", "#22d3ee", "#a78bfa", "#f45cc9", "#b6ff3c"];

function Panel({ role, tint }) {
  const Icon = role.icon;
  return (
    <div className="lp-glass" style={{ padding: 28, borderRadius: 24 }}>
      <div className="flex items-center gap-3" style={{ marginBottom: 20 }}>
        <span className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${tint}22`, color: tint }}><Icon size={24} /></span>
        <div>
          <p style={{ fontFamily: "Space Mono", fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase", color: tint }}>{role.tag}</p>
          <h3 style={{ fontSize: "1.5rem" }}>{role.key}</h3>
        </div>
      </div>
      <p style={{ color: "var(--ink-muted)", marginBottom: 20 }}>{role.line}</p>
      <div className="grid grid-cols-3 gap-2" style={{ marginBottom: 20 }}>
        {role.kpis.map(([label, val]) => (
          <div key={label} className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--glass-stroke)" }}>
            <p style={{ fontFamily: "Clash Display", fontSize: "1.4rem", fontWeight: 600 }}>{val}</p>
            <p style={{ fontSize: "0.72rem", color: "var(--ink-dim)" }}>{label}</p>
          </div>
        ))}
      </div>
      <ul className="space-y-2">
        {role.caps.map((c) => (
          <li key={c} className="flex items-center gap-2" style={{ fontSize: "0.92rem", color: "var(--ink-muted)" }}>
            <Check size={15} style={{ color: tint }} /> {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Roles() {
  const reduce = useReducedMotion();
  const wrap = useRef(null);
  const [active, setActive] = useState(0);

  useGSAP(() => {
    if (reduce) return;
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top top",
      end: `+=${ROLES.length * 90}%`,
      pin: ".lp-roles-pin",
      scrub: true,
      onUpdate: (self) => {
        const idx = Math.min(ROLES.length - 1, Math.floor(self.progress * ROLES.length));
        setActive(idx);
      },
    });
    return () => st.kill();
  }, { scope: wrap, dependencies: [reduce] });

  // reduced-motion: simple stacked grid, no pinning
  if (reduce) {
    return (
      <section id="roles" className="lp-section">
        <div className="lp-wrap">
          <p className="lp-eyebrow">One system, five command centers</p>
          <h2 style={{ fontSize: "clamp(2rem,5vw,3.4rem)", marginTop: 14, marginBottom: 40 }}>Built around <span className="lp-grad">who you are</span>.</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ROLES.map((r, i) => <Panel key={r.key} role={r} tint={TINT[i]} />)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="roles" ref={wrap}>
      <div className="lp-roles-pin" style={{ minHeight: "100dvh", display: "flex", alignItems: "center" }}>
        <div className="lp-wrap grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          {/* left — role list */}
          <div>
            <p className="lp-eyebrow">One system, five command centers</p>
            <h2 style={{ fontSize: "clamp(2rem,5vw,3.4rem)", marginTop: 14, marginBottom: 32 }}>Built around <span className="lp-grad">who you are</span>.</h2>
            <ul className="space-y-1">
              {ROLES.map((r, i) => {
                const on = i === active;
                const Icon = r.icon;
                return (
                  <li key={r.key} className="flex items-center gap-4 py-2 transition-all"
                    style={{ opacity: on ? 1 : 0.4, transform: on ? "translateX(8px)" : "none" }}>
                    <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: on ? `${TINT[i]}22` : "transparent", color: on ? TINT[i] : "var(--ink-dim)" }}><Icon size={18} /></span>
                    <span style={{ fontFamily: "Clash Display", fontSize: "1.9rem", fontWeight: 600, color: on ? "var(--ink-primary)" : "var(--ink-dim)" }}>{r.key}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8 h-1 w-full overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
              <div style={{ height: "100%", width: `${((active + 1) / ROLES.length) * 100}%`, background: "var(--aurora-gradient)", transition: "width 0.4s" }} />
            </div>
          </div>

          {/* right — animated panel */}
          <div style={{ position: "relative", minHeight: 420 }}>
            <AnimatePresence mode="wait">
              <motion.div key={active}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
                transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}>
                <Panel role={ROLES[active]} tint={TINT[active]} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
