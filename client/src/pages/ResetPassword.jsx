import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { GraduationCap, Loader2, ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { Field, Button, useToast } from "../components/ui/index.jsx";
import { useTheme } from "../lib/useTheme.js";
import api from "../lib/api.js";

export default function ResetPassword() {
  useTheme();
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const { push } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters");
    if (password !== confirm) return setError("Passwords do not match");
    setBusy(true);
    try {
      await api.post("/auth/reset", { token, password });
      push("Password updated — please sign in");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Could not reset password");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm animate-fade-up">
        <Link to="/" className="mb-6 flex items-center gap-2 no-underline focus-ring rounded-lg" aria-label="CampusOS home">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-on-primary">
            <GraduationCap size={20} />
          </span>
          <span className="text-lg font-bold">CampusOS</span>
        </Link>

        {!token ? (
          <div className="flex flex-col items-start gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-destructive/10 text-destructive"><ShieldAlert size={22} /></span>
            <h2 className="text-2xl font-bold tracking-tight">Invalid reset link</h2>
            <p className="text-sm text-muted-fg">This link is missing its token. Request a new one from the sign-in page.</p>
            <Link to="/login" className="mt-2 text-sm font-medium text-primary underline">Back to sign in</Link>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold tracking-tight">Set a new password</h2>
            <p className="mt-1 text-sm text-muted-fg">Choose a strong password for your account.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <Field label="New password" id="np" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              <Field label="Confirm password" id="cp" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" />
              {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
              <button type="submit" disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-on-primary transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.99] focus-ring disabled:opacity-60 cursor-pointer">
                {busy ? <Loader2 size={18} className="animate-spin" /> : <><CheckCircle2 size={18} /> Update password</>}
              </button>
            </form>
            <Link to="/login" className="mt-4 flex items-center justify-center gap-1.5 text-sm text-muted-fg hover:text-foreground">
              Back to sign in <ArrowRight size={14} />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
