import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth, HOME_BY_ROLE } from "../../context/AuthContext.jsx";

import Hud from "./sections/Hud.jsx";
import { HeroPanel, RolesPanel, FeaturesPanel, StatsPanel, CtaPanel } from "./sections/Panels.jsx";
import "./landing.css";

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const enter = () => navigate(user ? HOME_BY_ROLE[user.role] : "/login");

  const viewport = useRef(null);
  const track = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // DESKTOP: pin + translate the horizontal track by scroll (one continuous journey)
    mm.add("(min-width: 1025px) and (prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const onTick = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      const amount = () => track.current.scrollWidth - window.innerWidth;
      const tween = gsap.to(track.current, {
        x: () => -amount(),
        ease: "none",
        scrollTrigger: {
          trigger: viewport.current,
          start: "top top",
          end: () => "+=" + amount(),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setProgress(self.progress),
        },
      });

      // per-panel entrance reveals, driven by the horizontal scroll
      const ctx = gsap.context(() => {
        gsap.utils.toArray(".lp-panel").forEach((panel) => {
          const items = panel.querySelectorAll("[data-reveal]");
          gsap.from(items, {
            opacity: 0, y: 46, duration: 0.8, stagger: 0.09, ease: "power3.out",
            scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left 80%" },
          });
        });
        // parallax drift on the oversized index numerals
        gsap.utils.toArray(".lp-index").forEach((el) => {
          gsap.fromTo(el, { xPercent: 20 }, {
            xPercent: -20, ease: "none",
            scrollTrigger: { trigger: el.closest(".lp-panel"), containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          });
        });
      });

      ScrollTrigger.refresh();

      return () => {
        ctx.revert();
        tween.kill();
        gsap.ticker.remove(onTick);
        lenis.destroy();
        ScrollTrigger.getAll().forEach((t) => t.kill());
      };
    });

    // MOBILE / reduced motion: vertical stack — track progress from window scroll
    mm.add("(max-width: 1024px), (prefers-reduced-motion: reduce)", () => {
      const onScroll = () => {
        const max = document.body.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max : 0);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      return () => window.removeEventListener("scroll", onScroll);
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="landing">
      <div className="lp-grid" />
      <div className="lp-scanline" />
      <Hud progress={progress} onEnter={enter} />

      <div className="lp-viewport" ref={viewport}>
        <div className="lp-track" ref={track}>
          <HeroPanel onEnter={enter} />
          <RolesPanel />
          <FeaturesPanel />
          <StatsPanel />
          <CtaPanel onEnter={enter} />
        </div>
      </div>
    </div>
  );
}
