import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, ShieldCheck, Loader2, ArrowRight, UserPlus, CheckCircle2 } from "lucide-react";
import { useAuth, HOME_BY_ROLE } from "../context/AuthContext.jsx";
import { Field, Select, Button, Modal, useToast } from "../components/ui/index.jsx";
import { useTheme } from "../lib/useTheme.js";
import api from "../lib/api.js";

const DEMO = [
  { role: "University", email: "university@campus.edu", tone: "from-blue-500 to-indigo-600" },
  { role: "College", email: "college@campus.edu", tone: "from-sky-500 to-blue-600" },
  { role: "HOD", email: "hod@campus.edu", tone: "from-violet-500 to-purple-600" },
  { role: "Faculty", email: "faculty@campus.edu", tone: "from-amber-500 to-orange-600" },
  { role: "Student", email: "student@campus.edu", tone: "from-emerald-500 to-teal-600" },
];

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  useTheme(); // keep theme applied
  const [email, setEmail] = useState("university@campus.edu");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);

  // redirect already-authenticated users to their home (in an effect, not during render)
  useEffect(() => {
    if (user) navigate(HOME_BY_ROLE[user.role], { replace: true });
  }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(email, password);
      navigate(HOME_BY_ROLE[u.role], { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Left — brand / marketing panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-secondary to-indigo-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-black/10 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15 backdrop-blur">
            <GraduationCap size={24} />
          </span>
          <span className="text-xl font-bold tracking-tight">CampusOS</span>
        </div>
        <div className="relative">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            One platform for the entire academic hierarchy.
          </h1>
          <p className="mt-4 max-w-md text-white/80">
            Role-based control across University, College, Head of Department and Student — each sees
            exactly what they should, and nothing more.
          </p>
          <div className="mt-8 flex items-center gap-2 text-sm text-white/70">
            <ShieldCheck size={18} />
            Enterprise-grade RBAC, enforced on every request.
          </div>
        </div>
        <div className="relative text-sm text-white/60">© 2026 CampusOS · College Management System</div>
      </div>

      {/* Right — form */}
      <div className="flex items-center justify-center bg-background p-6 sm:p-10">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-white">
                <GraduationCap size={20} />
              </span>
              <span className="text-lg font-bold">CampusOS</span>
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
          <p className="mt-1 text-sm text-muted-fg">Sign in to your management portal.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field
              label="Email"
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campus.edu"
            />
            <Field
              label="Password"
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary font-medium text-white transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.99] focus-ring disabled:opacity-60 cursor-pointer"
            >
              {busy ? <Loader2 size={18} className="animate-spin" /> : <>Sign in <ArrowRight size={18} /></>}
            </button>
          </form>

          <div className="mt-8">
            <p className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-muted-fg">
              Demo accounts · password: <span className="tabular">password</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO.map((d) => (
                <button
                  key={d.email}
                  onClick={() => {
                    setEmail(d.email);
                    setPassword("password");
                  }}
                  className="group flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-left transition-colors hover:bg-muted focus-ring cursor-pointer"
                >
                  <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-br ${d.tone}`} />
                  <span className="text-sm font-medium">{d.role}</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setApplyOpen(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-3 py-2.5 text-sm font-medium text-muted-fg transition-colors hover:bg-muted hover:text-foreground focus-ring cursor-pointer"
            >
              <UserPlus size={16} /> New student? Apply for admission
            </button>
          </div>
        </div>
      </div>

      <ApplyModal open={applyOpen} onClose={() => setApplyOpen(false)} />
    </div>
  );
}

function ApplyModal({ open, onClose }) {
  const { push } = useToast();
  const [colleges, setColleges] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", collegeId: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      api.get("/admissions/colleges").then((r) => {
        setColleges(r.data);
        setForm((f) => ({ ...f, collegeId: r.data[0]?.id || "" }));
      });
      setDone(false);
      setForm({ name: "", email: "", phone: "", collegeId: "" });
    }
  }, [open]);

  const apply = async () => {
    setBusy(true);
    try {
      await api.post("/admissions/apply", form);
      setDone(true);
      push("Application submitted");
    } catch (e) {
      push(e.response?.data?.error || "Failed to apply", "destructive");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Apply for Admission"
      footer={done ? (
        <Button onClick={onClose}>Done</Button>
      ) : (
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={apply} disabled={busy || !form.name || !form.email || !form.collegeId}>
            {busy ? "Submitting…" : "Submit application"}
          </Button>
        </>
      )}
    >
      {done ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent"><CheckCircle2 size={26} /></span>
          <p className="font-medium">Application received</p>
          <p className="max-w-xs text-sm text-muted-fg">The college will review your application. Once approved, you can sign in with the email you provided.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Full name" id="apName" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
          <Field label="Email" id="apEmail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" hint="You'll sign in with this once approved." />
          <Field label="Phone (optional)" id="apPhone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="98765 43210" />
          <Select label="College" id="apCollege" value={form.collegeId} onChange={(e) => setForm({ ...form, collegeId: e.target.value })}>
            {colleges.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.city}</option>)}
          </Select>
        </div>
      )}
    </Modal>
  );
}
