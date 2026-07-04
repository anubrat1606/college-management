import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import {
  ArrowRight, ShieldCheck, ClipboardCheck, Award, Wallet, UserPlus,
  ClipboardList, CalendarClock, Library, BellRing, ArrowUpRight,
} from "lucide-react";

/* ---------------- 00 · HERO ---------------- */
export function HeroPanel({ onEnter }) {
  return (
    <section className="lp-panel">
      <div className="grid w-full items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="lp-eyebrow" data-reveal>CampusOS — v2.0 // College Operating System</p>
          <h1 className="lp-hero-title" data-reveal style={{ marginTop: 16 }}>
            The operating<br />system for the<br /><span className="acid">modern campus.</span>
          </h1>
          <p className="lp-hero-sub" data-reveal style={{ marginTop: 18 }}>
            University, College, HOD, Faculty and Student — five command centers, one source of truth.
            Attendance, exams, fees, admissions and timetables, secured by backend-enforced access control.
          </p>
          <div className="flex flex-wrap items-center gap-3" data-reveal style={{ marginTop: 26 }}>
            <button onClick={onEnter} className="lp-btn lp-btn-solid">Get started <ArrowRight size={16} /></button>
            <button onClick={onEnter} className="lp-btn lp-btn-ghost">Explore the demo</button>
          </div>
          <p className="lp-tag" data-reveal style={{ marginTop: 24 }}>[ scroll to travel the system → ]</p>
        </div>

        <div className="hidden justify-center lg:flex" data-reveal>
          <div className="lp-rings">
            <div className="lp-wave" />
            <div className="lp-wave d2" />
            <div className="lp-ring" />
            <div className="lp-ticks" />
            <div className="lp-ring r2" />
            <div className="lp-radar" />
            <div className="lp-gauge" />
            <div className="lp-ring r3" />
            <div className="lp-ring r4" />
            <div className="lp-orbit"><span className="lp-node trail" /></div>
            <div className="lp-orbit o2"><span className="lp-node sm" /></div>
            <div className="lp-orbit o3"><span className="lp-node sm" /></div>
            <div className="lp-orbit o4"><span className="lp-node sm" /></div>
            <div className="lp-cross"><span className="n" /><span className="e" /><span className="s" /><span className="w" /></div>
            <div className="lp-core" />
            <div className="lp-core-label">CORE // 5 ROLES</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 01 · ROLES ---------------- */
const ROLES = [
  ["01", "University", "Oversee every college — system KPIs, colleges, finance & admissions."],
  ["02", "College", "Run one campus — departments, faculty, students, fees & library."],
  ["03", "HOD", "Lead a department — courses, exams, timetable, results & leave."],
  ["04", "Faculty", "Teach without friction — attendance, marks & assignments."],
  ["05", "Student", "Everything about you — results, fees, books & schedule."],
];
export function RolesPanel() {
  return (
    <section className="lp-panel">
      <div className="w-full">
        <div className="flex items-end justify-between" style={{ marginBottom: 24 }}>
          <div>
            <p className="lp-eyebrow" data-reveal>01 — Access model</p>
            <h2 data-reveal style={{ fontSize: "clamp(1.8rem,4.4vw,3.2rem)", marginTop: 12 }}>Five roles.<br />One source of truth.</h2>
          </div>
          <span className="lp-index hidden md:block" data-reveal>01</span>
        </div>
        <div style={{ borderBottom: "1px solid var(--line)" }}>
          {ROLES.map(([n, name, desc]) => (
            <div key={n} className="lp-role-row" data-reveal>
              <span className="mono acid" style={{ fontSize: "0.9rem" }}>{n}</span>
              <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-8">
                <span className="lp-role-name">{name}</span>
                <span className="dim" style={{ fontSize: "0.9rem", maxWidth: "48ch" }}>{desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 02 · CAPABILITIES ---------------- */
const CAPS = [
  [ShieldCheck, "RBAC", "JWT-guarded, scope-filtered routes for all five roles."],
  [ClipboardCheck, "Live attendance", "Per-session present / absent / late, auto-aggregated."],
  [Award, "Exams & marksheets", "Schedule, grade, and export branded PDF transcripts."],
  [Wallet, "Fees & finance", "Online payments, PDF receipts, collection dashboards."],
  [UserPlus, "Admissions", "Public apply → review → approval mints a login."],
  [CalendarClock, "Timetable builder", "Weekly grid with automatic clash detection."],
  [ClipboardList, "Assignments", "Create, submit, grade and track feedback."],
  [Library, "Library", "Catalog with borrow / return and copy tracking."],
  [BellRing, "Notifications", "Unread bell, activity feed and broadcast notices."],
];
export function FeaturesPanel() {
  return (
    <section className="lp-panel">
      <div className="w-full">
        <div className="flex items-end justify-between" style={{ marginBottom: 24 }}>
          <div>
            <p className="lp-eyebrow" data-reveal>02 — Capabilities</p>
            <h2 data-reveal style={{ fontSize: "clamp(1.8rem,4.4vw,3.2rem)", marginTop: 12 }}>Everything a<br />campus runs on.</h2>
          </div>
          <span className="lp-index hidden md:block" data-reveal>02</span>
        </div>
        <div className="lp-caps">
          {CAPS.map(([Icon, title, desc]) => (
            <div key={title} className="lp-cap" data-reveal>
              <div className="i"><Icon size={20} /></div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 03 · STATS ---------------- */
function Counter({ to, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf, start;
    const tick = (t) => { if (!start) start = t; const p = Math.min(1, (t - start) / 1300); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{n.toLocaleString()}{suffix}</span>;
}
const STATS = [["Distinct roles", 5, ""], ["Attendance records", 4300, "+"], ["Feature modules", 12, ""], ["Guarded routes", 100, "%"]];
export function StatsPanel() {
  return (
    <section className="lp-panel">
      <div className="w-full">
        <p className="lp-eyebrow" data-reveal>03 — Scale</p>
        <h2 data-reveal style={{ fontSize: "clamp(1.8rem,4.4vw,3.2rem)", marginTop: 12, marginBottom: 44 }}>Numbers that<br />hold up.</h2>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map(([label, to, suffix]) => (
            <div key={label} className="lp-stat" data-reveal>
              <p className="lp-stat-num acid"><Counter to={to} suffix={suffix} /></p>
              <p className="dim mono" style={{ marginTop: 12, fontSize: "0.8rem", letterSpacing: "0.1em" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 04 · CTA (solid acid) ---------------- */
export function CtaPanel({ onEnter }) {
  return (
    <section className="lp-panel lp-panel-acid">
      <div className="w-full">
        <p className="lp-tag" data-reveal style={{ color: "rgba(0,0,0,0.6)" }}>04 — Start</p>
        <h2 data-reveal style={{ fontSize: "clamp(2.2rem,6.2vw,5rem)", marginTop: 16, maxWidth: "18ch" }}>
          Bring your entire campus online.
        </h2>
        <p data-reveal style={{ marginTop: 20, maxWidth: "44ch", color: "rgba(0,0,0,0.65)", fontSize: "1.05rem" }}>
          Five roles, one login screen, zero setup. Explore the full system with the built-in demo accounts.
        </p>
        <div className="flex flex-wrap items-center gap-3" data-reveal style={{ marginTop: 30 }}>
          <button onClick={onEnter} className="lp-btn" style={{ borderColor: "#000", background: "#000", color: "var(--acid)" }}>
            Get started <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="mono" data-reveal style={{ marginTop: 56, fontSize: "0.72rem", color: "rgba(0,0,0,0.55)", display: "flex", gap: 24, flexWrap: "wrap" }}>
          <span>© 2026 CAMPUSOS</span><span>REACT + NODE.JS</span><span>github.com/anubrat1606/college-management</span>
        </div>
      </div>
    </section>
  );
}
