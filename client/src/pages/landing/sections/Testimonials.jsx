import { Quote } from "lucide-react";
import Reveal from "./Reveal.jsx";

const QUOTES = [
  { text: "Admissions used to live in ten spreadsheets. Now an application becomes an enrolled student in two clicks.", name: "Registrar", role: "Kalinga State University", tint: "#7c5cff" },
  { text: "The timetable builder catching room clashes before I publish has saved my department every single term.", name: "Prof. Priya Khan", role: "Head of Department, CSE", tint: "#22d3ee" },
  { text: "I mark attendance in seconds and the students see it instantly. No more paper registers.", name: "Dr. Riya Das", role: "Faculty, Computer Science", tint: "#f45cc9" },
  { text: "Fees, results, my marksheet PDF, borrowed books — everything I need is one login away.", name: "Diya Verma", role: "Student, Semester 3", tint: "#b6ff3c" },
];

export default function Testimonials() {
  return (
    <section className="lp-section">
      <div className="lp-wrap">
        <Reveal>
          <p className="lp-eyebrow">Loved across the hierarchy</p>
          <h2 style={{ fontSize: "clamp(2rem,5vw,3.4rem)", marginTop: 14, marginBottom: 40, maxWidth: "16ch" }}>
            Every role, <span className="lp-grad">on the same page</span>.
          </h2>
        </Reveal>
        <div className="grid gap-4 md:grid-cols-2">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} delay={(i % 2) * 0.08}>
              <figure className="lp-glass h-full p-7" style={{ borderRadius: 22 }}>
                <Quote size={26} style={{ color: q.tint, opacity: 0.9 }} />
                <blockquote style={{ margin: "16px 0 20px", fontSize: "1.1rem", lineHeight: 1.6 }}>{q.text}</blockquote>
                <figcaption className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold" style={{ background: `${q.tint}22`, color: q.tint, fontFamily: "Clash Display" }}>
                    {q.name.split(" ").slice(-1)[0][0]}
                  </span>
                  <div>
                    <p style={{ fontWeight: 600 }}>{q.name}</p>
                    <p style={{ fontSize: "0.82rem", color: "var(--ink-dim)" }}>{q.role}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
