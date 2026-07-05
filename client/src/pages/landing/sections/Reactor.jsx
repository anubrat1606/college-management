import { useEffect, useRef } from "react";

// Precise SVG "reactor" — the hero's living HUD core.
// All rotation/pulse is CSS (see landing.css); the wrapper adds subtle
// cursor parallax. viewBox 0 0 400 400, centre 200,200.
export default function Reactor() {
  const wrap = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const tick = () => {
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      if (wrap.current)
        wrap.current.style.transform = `translate3d(${cur.x * 12}px, ${cur.y * 12}px, 0) rotateX(${-cur.y * 5}deg) rotateY(${cur.x * 5}deg)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf); };
  }, []);

  // build 12 degree labels (0,30,…330)
  const bearings = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div className="reactor-wrap" style={{ perspective: 900 }}>
      <div ref={wrap} className="reactor-tilt">
        <svg viewBox="0 0 400 400" className="reactor-svg" role="img" aria-label="System core">
          <defs>
            <filter id="rGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="rSweep" cx="200" cy="200" r="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ccff00" stopOpacity="0" />
              <stop offset="70%" stopColor="#ccff00" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#ccff00" stopOpacity="0.22" />
            </radialGradient>
          </defs>

          {/* expanding signal waves */}
          <circle cx="200" cy="200" r="70" className="rx-wave" />
          <circle cx="200" cy="200" r="70" className="rx-wave d2" />

          {/* static structure rings */}
          <circle cx="200" cy="200" r="196" className="rx-line" />
          <circle cx="200" cy="200" r="150" className="rx-line-faint" />
          <circle cx="200" cy="200" r="96" className="rx-line" />

          {/* rotating tick bezel */}
          <g className="rx-spin60">
            <circle cx="200" cy="200" r="184" className="rx-ticks" />
          </g>

          {/* cardinal ticks + bearing labels (static) */}
          <g className="rx-bearings">
            {bearings.map((deg) => {
              const a = ((deg - 90) * Math.PI) / 180;
              const major = deg % 90 === 0;
              const r1 = major ? 168 : 174;
              const x1 = 200 + r1 * Math.cos(a), y1 = 200 + r1 * Math.sin(a);
              const x2 = 200 + 180 * Math.cos(a), y2 = 200 + 180 * Math.sin(a);
              const tx = 200 + 158 * Math.cos(a), ty = 200 + 158 * Math.sin(a) + 3;
              return (
                <g key={deg}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} className={major ? "rx-tick-major" : "rx-tick-minor"} />
                  {major && <text x={tx} y={ty} textAnchor="middle" className="rx-label">{String(deg).padStart(3, "0")}</text>}
                </g>
              );
            })}
          </g>

          {/* rotating dashed lime ring */}
          <g className="rx-spin24"><circle cx="200" cy="200" r="132" className="rx-dash" /></g>

          {/* radar sweep + bright leading line */}
          <g className="rx-spin7">
            <path d="M200,200 L200,26 A174,174 0 0 1 320,74 Z" fill="url(#rSweep)" />
            <line x1="200" y1="200" x2="200" y2="26" className="rx-sweepline" />
          </g>

          {/* rotating gauge arc */}
          <g className="rx-spin9r"><circle cx="200" cy="200" r="116" className="rx-gauge" /></g>

          {/* secondary (blue) accent arc, counter-rotating */}
          <g className="rx-spin14"><circle cx="200" cy="200" r="150" className="rx-gauge2" /></g>

          {/* fine inner data ticks */}
          <g className="rx-spin40r"><circle cx="200" cy="200" r="108" className="rx-fine" /></g>

          {/* static data blips that pulse on the mid ring */}
          {[24, 132, 258].map((deg, i) => {
            const a = ((deg - 90) * Math.PI) / 180;
            return <circle key={deg} cx={200 + 150 * Math.cos(a)} cy={200 + 150 * Math.sin(a)} r="2.4" className="rx-blip" style={{ animationDelay: `${i * 0.7}s` }} />;
          })}

          {/* crosshair */}
          <line x1="200" y1="46" x2="200" y2="354" className="rx-cross" />
          <line x1="46" y1="200" x2="354" y2="200" className="rx-cross" />

          {/* orbiting satellites */}
          <g className="rx-spin12"><circle cx="200" cy="52" r="5" className="rx-node" /></g>
          <g className="rx-spin18r"><circle cx="200" cy="84" r="3.4" className="rx-node-w" /></g>
          <g className="rx-spin8"><circle cx="200" cy="112" r="2.8" className="rx-node-w" /></g>

          {/* core */}
          <circle cx="200" cy="200" r="30" className="rx-core-ring" />
          <g className="rx-core">
            <rect x="184" y="184" width="32" height="32" rx="3" transform="rotate(45 200 200)" className="rx-core-sq" />
          </g>
        </svg>
        <div className="reactor-readout mono">CORE // 5 ROLES · SYNC 100%</div>
      </div>
    </div>
  );
}
