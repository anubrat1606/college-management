import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth, HOME_BY_ROLE } from "../../context/AuthContext.jsx";

import Nav from "./sections/Nav.jsx";
import Hero from "./sections/Hero.jsx";
import Marquee from "./sections/Marquee.jsx";
import Features from "./sections/Features.jsx";
import Roles from "./sections/Roles.jsx";
import Preview from "./sections/Preview.jsx";
import Stats from "./sections/Stats.jsx";
import Testimonials from "./sections/Testimonials.jsx";
import CTA from "./sections/CTA.jsx";
import Footer from "./sections/Footer.jsx";
import "./landing.css";

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const enter = () => navigate(user ? HOME_BY_ROLE[user.role] : "/login");

  // Lenis smooth scroll synced with GSAP ScrollTrigger (skipped for reduced motion)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div className="landing">
      <Nav onSignIn={enter} onStart={enter} />
      <main>
        <Hero onStart={enter} onSignIn={enter} />
        <Marquee />
        <Features />
        <Roles />
        <Preview />
        <Stats />
        <Testimonials />
        <CTA onStart={enter} />
      </main>
      <Footer />
    </div>
  );
}
