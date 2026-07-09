import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GraduationCap, ShieldCheck, Loader2, ArrowRight, UserPlus, CheckCircle2, ArrowLeft, Search, Paperclip, X } from "lucide-react";
import { useAuth, HOME_BY_ROLE } from "../context/AuthContext.jsx";
import { Field, Select, Button, Modal, Badge, useToast } from "../components/ui/index.jsx";
import { useTheme } from "../lib/useTheme.js";
import api from "../lib/api.js";

const DEMO = [
  { role: "University", email: "university@campus.edu", tone: "#ccff00" },
  { role: "College", email: "college@campus.edu", tone: "#2ee394" },
  { role: "HOD", email: "hod@campus.edu", tone: "#2e5bff" },
  { role: "Faculty", email: "faculty@campus.edu", tone: "#f45cc9" },
  { role: "Student", email: "student@campus.edu", tone: "#22d3ee" },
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
  const [trackOpen, setTrackOpen] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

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
      {/* Left — brand / marketing panel (solid futurist) */}
      <div
        className="relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between"
        style={{
          background: "#0a0a0b", color: "#f4f4f0",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      >
        <div className="absolute left-0 top-0 h-full w-1" style={{ background: "#ccff00" }} />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-md" style={{ background: "#ccff00", color: "#0a0a0b" }}>
            <GraduationCap size={24} />
          </span>
          <span className="text-xl font-bold tracking-tight" style={{ fontFamily: "Clash Display" }}>CampusOS</span>
        </div>
        <div className="relative">
          <p className="mono text-xs uppercase tracking-[0.24em]" style={{ color: "#ccff00" }}>College Operating System // v2.0</p>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight" style={{ fontFamily: "Clash Display" }}>
            The operating system for the entire{" "}
            <span style={{ color: "#ccff00" }}>academic universe.</span>
          </h1>
          <p className="mt-5 max-w-md" style={{ color: "#9aa0b4" }}>
            Role-based control across University, College, HOD, Faculty and Student — each sees exactly
            what they should, and nothing more.
          </p>
          <div className="mt-8 flex items-center gap-2 text-sm" style={{ color: "#9aa0b4" }}>
            <ShieldCheck size={18} style={{ color: "#ccff00" }} />
            Backend-enforced RBAC, on every request.
          </div>
        </div>
        <div className="relative mono text-xs" style={{ color: "#5c5e66" }}>© 2026 CAMPUSOS · SYSTEM ONLINE ●</div>
      </div>

      {/* Right — form */}
      <div className="flex items-center justify-center bg-background p-6 sm:p-10">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 no-underline focus-ring rounded-lg" aria-label="Back to home">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-on-primary">
                <GraduationCap size={20} />
              </span>
              <span className="text-lg font-bold lg:hidden">CampusOS</span>
            </Link>
            <Link to="/" className="mono flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted-fg transition-colors hover:text-foreground focus-ring rounded">
              <ArrowLeft size={14} /> Home
            </Link>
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
            <div className="flex justify-end -mt-1.5">
              <button type="button" onClick={() => setForgotOpen(true)} className="text-xs text-muted-fg transition-colors hover:text-foreground focus-ring rounded">
                Forgot password?
              </button>
            </div>
            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-on-primary transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.99] focus-ring disabled:opacity-60 cursor-pointer"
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
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.tone }} />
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
            <button
              onClick={() => setTrackOpen(true)}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-fg transition-colors hover:text-foreground focus-ring cursor-pointer"
            >
              <Search size={14} /> Track your application status
            </button>
          </div>
        </div>
      </div>

      <ApplyModal open={applyOpen} onClose={() => setApplyOpen(false)} />
      <TrackModal open={trackOpen} onClose={() => setTrackOpen(false)} />
      <ForgotModal open={forgotOpen} onClose={() => setForgotOpen(false)} initialEmail={email} />
    </div>
  );
}

function ForgotModal({ open, onClose, initialEmail }) {
  const { push } = useToast();
  const [email, setEmail] = useState(initialEmail || "");
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open) { setEmail(initialEmail || ""); setLink(null); setSent(false); }
  }, [open, initialEmail]);

  const submit = async () => {
    setBusy(true);
    try {
      const r = await api.post("/auth/forgot", { email });
      setSent(true);
      if (r.data.resetLink) setLink(r.data.resetLink);
    } catch (e) {
      push(e.response?.data?.error || "Something went wrong", "destructive");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reset your password"
      footer={sent ? (
        <Button onClick={onClose}>Done</Button>
      ) : (
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={busy || !email}>{busy ? "Sending…" : "Send reset link"}</Button>
        </>
      )}
    >
      {sent ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-fg">If an account exists for <span className="font-medium text-foreground">{email}</span>, a reset link has been created (valid 30 minutes).</p>
          {link && (
            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-xs text-muted-fg">No email provider is wired in this demo, so use the link directly:</p>
              <Link to={link} onClick={onClose} className="mono block break-all text-sm text-primary underline">{link}</Link>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-fg">Enter your account email and we'll send a link to reset your password.</p>
          <Field label="Email" id="fpEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@campus.edu" />
        </div>
      )}
    </Modal>
  );
}

function ApplyModal({ open, onClose }) {
  const { push } = useToast();
  const [colleges, setColleges] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", collegeId: "" });
  const [docs, setDocs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const docRef = useRef(null);

  useEffect(() => {
    if (open) {
      api.get("/admissions/colleges").then((r) => {
        setColleges(r.data);
        setForm((f) => ({ ...f, collegeId: r.data[0]?.id || "" }));
      });
      setDone(false);
      setForm({ name: "", email: "", phone: "", collegeId: "" });
      setDocs([]);
    }
  }, [open]);

  const apply = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      docs.forEach((f) => fd.append("documents", f));
      await api.post("/admissions/apply", fd);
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

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Supporting documents (optional)</label>
            <input ref={docRef} type="file" multiple accept=".pdf,.png,.jpg,.jpeg" className="hidden"
              onChange={(e) => setDocs((d) => [...d, ...Array.from(e.target.files || [])].slice(0, 5))} />
            {docs.map((f, i) => (
              <div key={i} className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm">
                <Paperclip size={14} className="shrink-0 text-primary" />
                <span className="min-w-0 flex-1 truncate">{f.name}</span>
                <button type="button" onClick={() => setDocs((d) => d.filter((_, j) => j !== i))} className="text-muted-fg hover:text-destructive" aria-label="Remove">
                  <X size={14} />
                </button>
              </div>
            ))}
            {docs.length < 5 && (
              <button type="button" onClick={() => docRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-3 py-2 text-sm text-muted-fg hover:bg-muted focus-ring cursor-pointer">
                <Paperclip size={14} /> Attach marksheet / ID (PDF or image)
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

const STATUS_TONE = { pending: "primary", approved: "accent", rejected: "destructive" };

function TrackModal({ open, onClose }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => { if (open) { setEmail(""); setResult(null); } }, [open]);

  const check = async () => {
    setBusy(true);
    setResult(null);
    try {
      const { data } = await api.get("/admissions/status", { params: { email } });
      setResult(data.found ? data : { notFound: true });
    } catch {
      setResult({ notFound: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Track Application"
      footer={<>
        <Button variant="outline" onClick={onClose}>Close</Button>
        <Button onClick={check} disabled={busy || !email}>{busy ? "Checking…" : "Check status"}</Button>
      </>}
    >
      <div className="space-y-4">
        <Field label="Application email" id="trackEmail" type="email" value={email}
          onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
          hint="Enter the email you applied with." />

        {result?.notFound && (
          <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-fg">
            No application found for that email. Double-check it, or apply for admission.
          </p>
        )}
        {result && !result.notFound && (
          <div className="rounded-lg border border-border p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium">{result.name}</p>
              <Badge tone={STATUS_TONE[result.status]}>{result.status}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-fg">{result.college} · applied {result.appliedAt}</p>
            {result.status === "approved" && (
              <p className="mt-3 text-sm text-accent">Approved! Sign in with this email and password “password”.</p>
            )}
            {result.status === "pending" && (
              <p className="mt-3 text-sm text-muted-fg">Your application is under review. You’ll be able to sign in once approved.</p>
            )}
            {result.status === "rejected" && (
              <p className="mt-3 text-sm text-destructive">This application was not accepted. You may re-apply.</p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
