import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { motion } from "motion/react";

const LINKS = [
  { label: "Features", href: "#features" },
  { label: "Roles", href: "#roles" },
  { label: "Preview", href: "#preview" },
  { label: "Impact", href: "#stats" },
];

export default function Nav({ onSignIn, onStart }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      className={`lp-nav ${scrolled ? "lp-nav-scrolled" : ""}`}
    >
      <div className="lp-wrap flex h-[68px] items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 no-underline">
          <span className="grid h-9 w-9 place-items-center rounded-xl text-[#0a0a0f]" style={{ background: "var(--aurora-gradient)" }}>
            <GraduationCap size={20} />
          </span>
          <span style={{ fontFamily: "Clash Display", fontWeight: 600, fontSize: "1.15rem", color: "var(--ink-primary)" }}>CampusOS</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="lp-nav-link">{l.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button onClick={onSignIn} className="lp-btn lp-btn-ghost" style={{ height: 42 }}>Sign in</button>
          <button onClick={onStart} className="lp-btn lp-btn-primary hidden sm:inline-flex" style={{ height: 42 }}>Get started</button>
        </div>
      </div>
    </motion.header>
  );
}
