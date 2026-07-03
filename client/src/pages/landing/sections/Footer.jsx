import { GraduationCap, Github, ArrowUp } from "lucide-react";

const COLS = [
  { title: "Product", links: ["Features", "Roles", "Preview", "Security"] },
  { title: "Roles", links: ["University", "College", "HOD", "Faculty", "Student"] },
  { title: "Resources", links: ["Documentation", "Demo accounts", "Changelog", "Status"] },
  { title: "Company", links: ["About", "Privacy", "Terms", "Contact"] },
];

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--glass-stroke)", position: "relative" }}>
      <div className="lp-wrap" style={{ paddingTop: 64, paddingBottom: 40 }}>
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <a href="#top" className="flex items-center gap-2.5 no-underline">
              <span className="grid h-9 w-9 place-items-center rounded-xl text-[#0a0a0f]" style={{ background: "var(--aurora-gradient)" }}><GraduationCap size={20} /></span>
              <span style={{ fontFamily: "Clash Display", fontWeight: 600, fontSize: "1.15rem" }}>CampusOS</span>
            </a>
            <p style={{ color: "var(--ink-dim)", fontSize: "0.9rem", marginTop: 16, maxWidth: "30ch" }}>
              The college management system for the entire academic hierarchy.
            </p>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <p style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 14 }}>{c.title}</p>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}><a href="#top" className="lp-nav-link" style={{ fontSize: "0.88rem" }}>{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 sm:flex-row" style={{ borderTop: "1px solid var(--glass-stroke)", paddingTop: 24 }}>
          <p style={{ color: "var(--ink-dim)", fontSize: "0.85rem" }}>© 2026 CampusOS · Built with React + Node.js</p>
          <div className="flex items-center gap-3">
            <a href="https://github.com/anubrat1606/college-management" target="_blank" rel="noreferrer" className="grid h-9 w-9 place-items-center rounded-lg lp-nav-link" style={{ background: "var(--glass-fill)", border: "1px solid var(--glass-stroke)" }} aria-label="GitHub">
              <Github size={16} />
            </a>
            <a href="#top" className="grid h-9 w-9 place-items-center rounded-lg lp-nav-link" style={{ background: "var(--glass-fill)", border: "1px solid var(--glass-stroke)" }} aria-label="Back to top">
              <ArrowUp size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
