import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { X, Inbox, Check, AlertCircle } from "lucide-react";

// ---------- Button ----------
export function Button({ variant = "primary", size = "md", className = "", children, ...props }) {
  const variants = {
    primary: "bg-primary text-white hover:brightness-110 shadow-sm",
    accent: "bg-accent text-white hover:brightness-110 shadow-sm",
    outline: "border border-border bg-surface text-foreground hover:bg-muted",
    ghost: "text-muted-fg hover:bg-muted hover:text-foreground",
    destructive: "bg-destructive text-white hover:brightness-110",
  };
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", icon: "h-10 w-10" };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-[filter,background-color,transform] duration-150 active:scale-[0.98] focus-ring disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// ---------- Badge ----------
export function Badge({ tone = "muted", children }) {
  const tones = {
    muted: "bg-muted text-muted-fg",
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent",
    destructive: "bg-destructive/10 text-destructive",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium tabular ${tones[tone]}`}>
      {children}
    </span>
  );
}

// ---------- Card ----------
export function Card({ className = "", children }) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}

export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-muted-fg">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ---------- Skeleton ----------
export function Skeleton({ className = "" }) {
  return <div className={`skeleton ${className}`} />;
}

// ---------- Empty state ----------
export function EmptyState({ title = "Nothing here yet", hint, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-fg">
        <Icon size={22} />
      </div>
      <p className="font-medium">{title}</p>
      {hint && <p className="max-w-sm text-sm text-muted-fg">{hint}</p>}
    </div>
  );
}

// ---------- DataTable ----------
export function DataTable({ columns, rows, empty }) {
  if (!rows?.length) return <EmptyState {...(empty || {})} />;
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-fg">
            {columns.map((c) => (
              <th key={c.key} className={`px-4 py-3 font-semibold ${c.align === "right" ? "text-right" : ""}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id || i} className="border-b border-border/70 last:border-0 transition-colors hover:bg-muted/50">
              {columns.map((c) => (
                <td key={c.key} className={`px-4 py-3 ${c.align === "right" ? "text-right" : ""} ${c.mono ? "tabular" : ""}`}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------- Modal ----------
export function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md animate-fade-up card p-0">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-muted-fg hover:bg-muted hover:text-foreground focus-ring cursor-pointer" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

// ---------- Text input ----------
export function Field({ label, id, hint, error, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`h-10 w-full rounded-lg border bg-surface px-3 text-sm focus-ring ${error ? "border-destructive" : "border-border"}`}
        {...props}
      />
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-fg">{hint}</p>
      )}
    </div>
  );
}

export function Select({ label, id, children, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      )}
      <select id={id} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm focus-ring" {...props}>
        {children}
      </select>
    </div>
  );
}

// ---------- Toast ----------
const ToastCtx = createContext(null);
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, tone = "accent") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm shadow-card-hover animate-fade-up"
          >
            <span className={t.tone === "destructive" ? "text-destructive" : "text-accent"}>
              {t.tone === "destructive" ? <AlertCircle size={16} /> : <Check size={16} />}
            </span>
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
