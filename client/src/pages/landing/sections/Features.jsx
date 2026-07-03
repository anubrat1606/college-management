import {
  ShieldCheck, ClipboardCheck, Award, Wallet, UserPlus, ClipboardList,
  CalendarClock, CalendarOff, Library, BellRing,
} from "lucide-react";
import Reveal from "./Reveal.jsx";

const FEATURES = [
  { icon: ShieldCheck, span: "lp-col-3", title: "5-role RBAC", body: "University → College → HOD → Faculty → Student. Every route is JWT-guarded and scope-filtered on the server — real permissions, not hidden buttons." },
  { icon: ClipboardCheck, span: "lp-col-3", title: "Live attendance", body: "Faculty mark present / absent / late per session; the system aggregates it into per-course percentages instantly." },
  { icon: Award, span: "lp-col-2", title: "Exams & PDF marksheets", body: "Schedule exams, enter marks, auto-compute GPA, and download branded transcripts." },
  { icon: Wallet, span: "lp-col-2", title: "Fees & finance", body: "Online payments, PDF receipts, and collection dashboards for college & university." },
  { icon: UserPlus, span: "lp-col-2", title: "Admissions", body: "Public apply form → review queue → approval mints a real student login." },
  { icon: CalendarClock, span: "lp-col-3", title: "Timetable builder", body: "Drag classes onto a weekly grid — clashing faculty or rooms are rejected automatically with a reason." },
  { icon: Library, span: "lp-col-3", title: "Library", body: "A per-college catalog with borrow / return loans and live copy-count tracking." },
  { icon: ClipboardList, span: "lp-col-2", title: "Assignments", body: "Faculty create & grade; students submit and track feedback." },
  { icon: CalendarOff, span: "lp-col-2", title: "Leave workflow", body: "Requests flow to the HOD's approve / reject queue with instant notifications." },
  { icon: BellRing, span: "lp-col-2", title: "Notifications & activity", body: "An unread-badge bell, scoped activity feed, and broadcast notices keep everyone in sync." },
];

function Card({ f, i }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const Icon = f.icon;
  return (
    <Reveal className={`lp-card ${f.span}`} delay={(i % 3) * 0.06}>
      <div onMouseMove={onMove} style={{ height: "100%" }}>
        <div className="lp-card-icon"><Icon size={22} /></div>
        <h3>{f.title}</h3>
        <p>{f.body}</p>
      </div>
    </Reveal>
  );
}

export default function Features() {
  return (
    <section id="features" className="lp-section">
      <div className="lp-wrap">
        <Reveal>
          <p className="lp-eyebrow">Everything, in one place</p>
          <h2 style={{ fontSize: "clamp(2rem, 5vw, 3.4rem)", marginTop: 14, maxWidth: "16ch" }}>
            A complete <span className="lp-grad">campus ERP</span>, not a pile of spreadsheets.
          </h2>
        </Reveal>
        <div className="lp-bento" style={{ marginTop: 48 }}>
          {FEATURES.map((f, i) => <Card key={f.title} f={f} i={i} />)}
        </div>
      </div>
    </section>
  );
}
