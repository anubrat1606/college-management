import { useState } from "react";
import { CalendarDays, Plus, Clock, CheckCircle2, XCircle } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Modal, Field, Button, Skeleton, EmptyState, Badge, useToast } from "../../components/ui/index.jsx";

const statusMeta = {
  pending: { tone: "primary", icon: Clock, label: "Pending" },
  approved: { tone: "accent", icon: CheckCircle2, label: "Approved" },
  rejected: { tone: "destructive", icon: XCircle, label: "Rejected" },
};

const daysBetween = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000) + 1);

export default function MyLeave() {
  const { data, loading, refetch } = useFetch("/me/leave");
  const { push } = useToast();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ fromDate: "", toDate: "", reason: "" });
  const [saving, setSaving] = useState(false);

  const apply = async () => {
    setSaving(true);
    try {
      await api.post("/leave", form);
      push("Leave request submitted");
      setModal(false);
      setForm({ fromDate: "", toDate: "", reason: "" });
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Leave"
        subtitle="Request time off and track your requests."
        action={<Button onClick={() => setModal(true)}><Plus size={16} /> Request Leave</Button>}
      />
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No leave requests" hint="Submit a request to get started." icon={CalendarDays} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((l) => {
            const m = statusMeta[l.status];
            const Icon = m.icon;
            return (
              <Card key={l.id} className="flex flex-wrap items-center gap-4 animate-fade-up">
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${m.tone === "accent" ? "bg-accent/10 text-accent" : m.tone === "destructive" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
                  <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold tabular">{l.fromDate} → {l.toDate}</h3>
                    <Badge tone={m.tone}>{m.label}</Badge>
                  </div>
                  <p className="text-xs text-muted-fg">{daysBetween(l.fromDate, l.toDate)} day(s){l.reason ? ` · ${l.reason}` : ""}{l.decidedBy ? ` · by ${l.decidedBy}` : ""}</p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Request Leave"
        footer={<><Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
          <Button onClick={apply} disabled={saving || !form.fromDate || !form.toDate}>{saving ? "Submitting…" : "Submit"}</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="From" id="lfrom" type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} />
            <Field label="To" id="lto" type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="lreason" className="text-sm font-medium">Reason</label>
            <textarea id="lreason" rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus-ring" placeholder="Briefly describe your reason…" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
