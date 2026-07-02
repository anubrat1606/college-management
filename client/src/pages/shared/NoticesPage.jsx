import { useState } from "react";
import { Bell, Building2, Layers, GraduationCap, Plus } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Skeleton, EmptyState, Badge, Button, Modal, Field, useToast } from "../../components/ui/index.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const SCOPE_BY_ROLE = {
  university: { scope: "university", label: "Everyone (University-wide)" },
  college: { scope: "college", label: "My College" },
  hod: { scope: "department", label: "My Department" },
};

const SCOPE_META = {
  university: { icon: Building2, tone: "primary", label: "University" },
  college: { icon: Layers, tone: "accent", label: "College" },
  department: { icon: GraduationCap, tone: "muted", label: "Department" },
};

export default function NoticesPage() {
  const { data, loading, refetch } = useFetch("/notices");
  const { user } = useAuth();
  const { push } = useToast();
  const authoring = SCOPE_BY_ROLE[user.role];
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: "", body: "" });
  const [saving, setSaving] = useState(false);

  const publish = async () => {
    setSaving(true);
    try {
      const { data: r } = await api.post("/notices", { ...form, scope: authoring.scope });
      push(`Notice published to ${r.notified} people`);
      setModal(false);
      setForm({ title: "", body: "" });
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
        title="Notices & Announcements"
        subtitle="Everything relevant to you, newest first."
        action={authoring && <Button onClick={() => setModal(true)}><Plus size={16} /> New Notice</Button>}
      />
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No notices" hint="Announcements will appear here." icon={Bell} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((n, i) => {
            const meta = SCOPE_META[n.scope] || SCOPE_META.department;
            const Icon = meta.icon;
            return (
              <Card key={n.id} className="flex gap-4 animate-fade-up" >
                <span className="grid h-10 w-10 shrink-0 place-items-center self-start rounded-lg bg-primary/10 text-primary">
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{n.title}</h3>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-fg">{n.body}</p>
                  <p className="mt-2 text-xs text-muted-fg tabular">{n.author} · {n.date}</p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {authoring && (
        <Modal open={modal} onClose={() => setModal(false)} title="Publish Notice"
          footer={<><Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={publish} disabled={saving || !form.title}>{saving ? "Publishing…" : "Publish"}</Button></>}>
          <div className="space-y-4">
            <div className="rounded-lg bg-muted px-3 py-2 text-sm">
              Audience: <span className="font-medium">{authoring.label}</span>
            </div>
            <Field label="Title" id="ntitle" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Library closed on Friday" />
            <div className="space-y-1.5">
              <label htmlFor="nbody" className="text-sm font-medium">Message</label>
              <textarea id="nbody" rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus-ring" placeholder="Write your announcement…" />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
