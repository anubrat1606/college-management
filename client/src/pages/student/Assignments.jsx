import { useState } from "react";
import { ClipboardList, FileText, CheckCircle2, Clock } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Modal, Button, Skeleton, EmptyState, Badge, useToast } from "../../components/ui/index.jsx";

export default function Assignments() {
  const { data, loading, refetch } = useFetch("/me/assignments");
  const { push } = useToast();
  const [open, setOpen] = useState(null);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    try {
      await api.post(`/assignments/${open.id}/submit`, { text });
      push("Assignment submitted");
      setOpen(null);
      setText("");
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setSaving(false);
    }
  };

  const statusOf = (a) => (a.grade != null ? "graded" : a.submissionId ? "submitted" : "pending");

  return (
    <div>
      <PageHeader title="Assignments" subtitle="Your coursework — submit and track grades." />
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No assignments" icon={ClipboardList} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((a) => {
            const st = statusOf(a);
            return (
              <Card key={a.id} className="flex flex-wrap items-center gap-4 animate-fade-up">
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${st === "graded" ? "bg-accent/10 text-accent" : st === "submitted" ? "bg-primary/10 text-primary" : "bg-muted text-muted-fg"}`}>
                  {st === "graded" ? <CheckCircle2 size={20} /> : st === "submitted" ? <FileText size={20} /> : <Clock size={20} />}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{a.title}</h3>
                  <p className="text-xs text-muted-fg tabular">{a.courseCode} · {a.courseTitle} · due {a.dueDate}</p>
                  {a.feedback && <p className="mt-1 text-xs text-accent">Feedback: {a.feedback}</p>}
                </div>
                {st === "graded" ? (
                  <Badge tone="accent">{a.grade}/{a.maxPoints}</Badge>
                ) : st === "submitted" ? (
                  <Badge tone="primary">Submitted</Badge>
                ) : (
                  <Button size="sm" onClick={() => { setOpen(a); setText(""); }}>Submit</Button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title}
        footer={<><Button variant="outline" onClick={() => setOpen(null)}>Cancel</Button>
          <Button onClick={submit} disabled={saving || !text.trim()}>{saving ? "Submitting…" : "Submit"}</Button></>}>
        <div className="space-y-3">
          {open?.description && <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-fg">{open.description}</p>}
          <div className="space-y-1.5">
            <label htmlFor="subtext" className="text-sm font-medium">Your submission</label>
            <textarea id="subtext" rows={5} value={text} onChange={(e) => setText(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus-ring"
              placeholder="Paste your answer or a link to your work…" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
