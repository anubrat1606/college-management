import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal.jsx";

export default function CTA({ onStart }) {
  return (
    <section className="lp-section">
      <div className="lp-wrap">
        <Reveal>
          <div className="relative overflow-hidden text-center" style={{ borderRadius: 32, padding: "80px 24px", border: "1px solid var(--glass-stroke)" }}>
            <div className="lp-mesh" style={{ inset: 0, opacity: 0.9 }} />
            <div className="relative" style={{ zIndex: 2 }}>
              <h2 style={{ fontSize: "clamp(2.2rem,6vw,4rem)", maxWidth: "16ch", margin: "0 auto" }}>
                Bring your entire campus <span className="lp-grad">online</span>.
              </h2>
              <p style={{ color: "var(--ink-muted)", maxWidth: "44ch", margin: "20px auto 0" }}>
                Five roles, one login screen, zero setup. Explore the full system with the built-in demo accounts.
              </p>
              <button onClick={onStart} className="lp-btn lp-btn-primary lp-btn-lg" style={{ marginTop: 32 }}>
                Get started free <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
